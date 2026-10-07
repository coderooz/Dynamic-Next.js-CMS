import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import SignOutButton from "@/components/auth/SignOutButton";

const NAV = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/environment", label: "Environment", exact: false },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="text-sm font-bold tracking-wide">
            UserDev <span className="text-slate-500">Dashboard</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-slate-400 sm:inline">
              {session.user?.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-8 md:flex-row">
        <nav className="flex shrink-0 flex-row gap-2 md:w-48 md:flex-col">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-300"
          >
            ← View site
          </Link>
        </nav>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
