import { NextResponse } from "next/server";
import { deleteEnvVar } from "@/lib/envVault";

interface RouteContext {
  params: Promise<{ key: string }>;
}

// Gated by middleware.ts (requires a NextAuth session).
export async function DELETE(_req: Request, { params }: RouteContext) {
  const { key } = await params;
  try {
    const deleted = await deleteEnvVar(key);
    if (!deleted) {
      return NextResponse.json({ error: `No variable named "${key}".` }, { status: 404 });
    }
    return NextResponse.json({ ok: true, key });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete variable." },
      { status: 500 }
    );
  }
}
