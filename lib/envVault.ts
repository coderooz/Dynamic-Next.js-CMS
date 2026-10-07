// lib/envVault.ts
// Encrypted runtime settings vault.
// Reads/writes secrets in the `env_vars` collection so API keys and other
// environment variables can be managed from the Settings dashboard
// (`/settings/env`) without redeploying.
//
// SECURITY NOTES:
// - Encryption key comes from `SETTINGS_ENCRYPTION_KEY` (64 hex chars).
//   Generate one with:
//     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
// - Plaintext values NEVER leave the server: API responses carry only masks.
// - These routes are currently ungated. Gate `/settings/**` and
//   `/api/settings/**` behind authentication as soon as admin auth lands
//   (tracked: "feat: authentication for admin routes").

import crypto from "crypto";
import { connectToDatabase } from "@/lib/db";
import EnvVar, { ENV_KEY_PATTERN, EnvVarType } from "@/models/EnvVar";

const KEY_TTL_MS = 60_000;
const valueCache = new Map<string, { value: string; expiresAt: number }>();

function getEncryptionKey(): Buffer {
  const hex = process.env.SETTINGS_ENCRYPTION_KEY;
  if (!hex) {
    throw new Error(
      "SETTINGS_ENCRYPTION_KEY is not set. Generate one and add it to .env.local (see .env.example)."
    );
  }
  if (!/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error("SETTINGS_ENCRYPTION_KEY must be 64 hex characters (32 bytes).");
  }
  return Buffer.from(hex, "hex");
}

export function encryptSecret(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return `${iv.toString("hex")}:${cipher.getAuthTag().toString("hex")}:${ciphertext.toString("hex")}`;
}

export function decryptSecret(payload: string): string {
  const [ivHex, tagHex, dataHex] = payload.split(":");
  if (!ivHex || !tagHex || !dataHex) throw new Error("Malformed encrypted payload.");
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return decipher.update(dataHex, "hex", "utf8") + decipher.final("utf8");
}

export function isValidEnvKey(key: string): boolean {
  return typeof key === "string" && key.length <= 64 && ENV_KEY_PATTERN.test(key);
}

/** Mask for display: last 4 chars only, e.g. `••••••ab12`. */
export function maskSecret(plaintext: string): string {
  if (plaintext.length <= 4) return "••••";
  return `••••••${plaintext.slice(-4)}`;
}

export interface MaskedEnvVar {
  key: string;
  description: string;
  maskedValue: string;
  updatedAt: string;
}

function toMasked(doc: EnvVarType): MaskedEnvVar {
  return {
    key: doc.key,
    description: doc.description ?? "",
    maskedValue: maskSecret(decryptSecret(doc.encryptedValue)),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

/** Server-side read of a plaintext secret (never expose via API). Cached 60s. */
export async function getEnvVar(key: string): Promise<string | null> {
  const cached = valueCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  await connectToDatabase();
  const doc = await EnvVar.findOne({ key }).lean<EnvVarType>();
  if (!doc) return null;

  const value = decryptSecret(doc.encryptedValue);
  valueCache.set(key, { value, expiresAt: Date.now() + KEY_TTL_MS });
  return value;
}

export async function listEnvVars(): Promise<MaskedEnvVar[]> {
  await connectToDatabase();
  const docs = await EnvVar.find({}).sort({ key: 1 }).lean<EnvVarType[]>();
  return docs.map(toMasked);
}

export async function setEnvVar(key: string, value: string, description = ""): Promise<void> {
  if (!isValidEnvKey(key)) {
    throw new Error("Invalid key. Use UPPER_SNAKE_CASE, max 64 chars (e.g. STRIPE_SECRET_KEY).");
  }
  if (typeof value !== "string" || value.length === 0 || value.length > 4096) {
    throw new Error("Value must be a non-empty string up to 4096 characters.");
  }
  await connectToDatabase();
  await EnvVar.findOneAndUpdate(
    { key },
    { key, encryptedValue: encryptSecret(value), description: description.slice(0, 280) },
    { upsert: true, new: true }
  );
  valueCache.delete(key);
}

export async function deleteEnvVar(key: string): Promise<boolean> {
  await connectToDatabase();
  const res = await EnvVar.deleteOne({ key });
  valueCache.delete(key);
  return res.deletedCount === 1;
}
