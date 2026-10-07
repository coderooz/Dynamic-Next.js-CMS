import type { Metadata } from "next";
import { listEnvVars } from "@/lib/envVault";
import EnvVarManager from "@/components/settings/EnvVarManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Environment Settings",
  description: "Manage runtime API keys and environment variables without redeploying.",
};

export default async function EnvironmentPage() {
  let vars: Awaited<ReturnType<typeof listEnvVars>> = [];
  let loadError: string | null = null;

  try {
    vars = await listEnvVars();
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load variables.";
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
        Dashboard · Settings
      </p>
      <h1 className="mt-1 text-2xl font-bold">Environment Variables</h1>
      <p className="mt-2 text-sm text-slate-400">
        Add API keys and other runtime configuration here. Values are stored
        encrypted in MongoDB and take effect without a redeploy. Only the
        MongoDB connection itself lives in <code className="text-slate-200">.env</code>.
      </p>
      <div className="mt-6">
        <EnvVarManager initialVars={vars} loadError={loadError} />
      </div>
    </div>
  );
}
