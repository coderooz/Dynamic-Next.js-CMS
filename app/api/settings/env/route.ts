import { NextResponse } from "next/server";
import { isValidEnvKey, listEnvVars, setEnvVar } from "@/lib/envVault";

// Gated by middleware.ts (requires a NextAuth session).

export async function GET() {
  try {
    return NextResponse.json({ vars: await listEnvVars() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load variables." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  let body: { key?: unknown; value?: unknown; description?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { key, value, description } = body;
  if (typeof key !== "string" || !isValidEnvKey(key)) {
    return NextResponse.json(
      { error: "Invalid key. Use UPPER_SNAKE_CASE, max 64 chars (e.g. STRIPE_SECRET_KEY)." },
      { status: 400 }
    );
  }
  if (typeof value !== "string" || value.length === 0 || value.length > 4096) {
    return NextResponse.json(
      { error: "Value must be a non-empty string up to 4096 characters." },
      { status: 400 }
    );
  }

  try {
    await setEnvVar(key, value, typeof description === "string" ? description : "");
    return NextResponse.json({ ok: true, key });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save variable." },
      { status: 500 }
    );
  }
}
