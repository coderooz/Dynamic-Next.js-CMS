import Link from "next/link";
import type { Metadata } from "next";
import { connectToDatabase } from "@/lib/db";
import Page from "@/models/Model";
import EnvVar from "@/models/EnvVar";
import type { ModelSchemaType } from "@/types/Models";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "UserDev Dashboard",
  description: "Overview of pages, content and runtime configuration.",
};

interface StatCardProps {
  label: string;
  value: number | string;
  hint: string;
  href?: string;
}

function StatCard({ label, value, hint, href }: StatCardProps) {
  const body = (
    <>
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </>
  );
  const cls =
    "rounded-xl border border-slate-800 bg-slate-900 p-6 hover:border-slate-600";
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export default async function DashboardPage() {
  await connectToDatabase();
  const pages = await Page.find({}).lean<ModelSchemaType[]>();
  const envVarCount = await EnvVar.countDocuments();
  const sectionCount = pages.reduce((n, p) => n + (p.sections?.length ?? 0), 0);
  const lastUpdated = pages.reduce<number | null>(
    (latest, p) => {
      const t = p.updatedAt ? new Date(p.updatedAt).getTime() : 0;
      return latest === null || t > latest ? t : latest;
    },
    null
  );

  return (
    <div>
      <h1 className="text-2xl font-bold">Overview</h1>
      <p className="mt-1 text-sm text-slate-400">
        Live state of your site, content and runtime configuration.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Pages" value={pages.length} hint="Documents in the pages collection" />
        <StatCard label="Sections" value={sectionCount} hint="UI blocks rendered across pages" />
        <StatCard
          label="Env variables"
          value={envVarCount}
          hint="Runtime secrets — manage without redeploy"
          href="/dashboard/environment"
        />
        <StatCard
          label="Last content update"
          value={lastUpdated ? new Date(lastUpdated).toLocaleDateString() : "—"}
          hint={lastUpdated ? new Date(lastUpdated).toLocaleString() : "No pages yet"}
        />
      </div>
    </div>
  );
}
