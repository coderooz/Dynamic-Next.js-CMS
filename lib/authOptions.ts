// lib/authOptions.ts
// NextAuth (v4) configuration — single-admin credentials auth.
// The dashboard (/dashboard/**) and settings API (/api/settings/**) are gated
// by middleware.ts; see .env.example for the required variables.
// To add OAuth providers later (e.g. GitHub), append them to `providers`
// and set their client env vars — no other code changes needed.

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  secret: process.env.AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Admin",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email;
        const password = credentials?.password;
        if (!email || !password) return null;
        if (email !== process.env.ADMIN_EMAIL) return null;

        const hash = process.env.ADMIN_PASSWORD_HASH;
        if (!hash) {
          throw new Error(
            "ADMIN_PASSWORD_HASH is not set. Generate one and add it to .env.local (see .env.example)."
          );
        }
        const ok = await bcrypt.compare(password, hash);
        if (!ok) return null;
        return { id: "admin", email };
      },
    }),
  ],
};
