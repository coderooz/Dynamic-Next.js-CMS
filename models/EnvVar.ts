// models/EnvVar.ts
// Runtime-managed secrets (API keys, third-party tokens, feature flags).
// Values are stored AES-256-GCM encrypted — NEVER in plaintext.
// Only the MongoDB connection itself lives in `.env`; everything else
// belongs here so it can change without a redeploy.

import mongoose, { Document, Schema } from "mongoose";

export interface EnvVarType extends Document {
  key: string;
  /** AES-256-GCM payload: `<iv hex>:<authTag hex>:<ciphertext hex>` */
  encryptedValue: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export const ENV_KEY_PATTERN = /^[A-Z][A-Z0-9_]*$/;

const EnvVarSchema = new Schema<EnvVarType>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
      match: ENV_KEY_PATTERN,
      maxlength: 64,
    },
    encryptedValue: { type: String, required: true },
    description: { type: String, default: "", maxlength: 280 },
  },
  { timestamps: true }
);

export default mongoose.models.EnvVar ||
  mongoose.model<EnvVarType>("EnvVar", EnvVarSchema, "env_vars");
