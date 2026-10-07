# Security Policy

## Supported Versions

Security fixes are applied to the following versions of this project:

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | ✅ Latest release  |
| main    | ✅ Active branch   |
| < 0.1.x | ❌ Not supported   |

If you are using an older release, please upgrade to the latest `0.1.x` release
or the `main` branch before reporting an issue that may already be fixed.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Report them privately by email to the maintainer:

- **Email:** contact@coderooz.in

Include as much detail as you can so the issue can be reproduced and fixed
quickly:

- Description of the vulnerability and its potential impact
- Step-by-step reproduction steps or a proof of concept
- Affected version(s), file(s), and/or routes
- Any suggested fixes (optional)

### What to expect

| Stage              | Timeline              |
| ------------------ | --------------------- |
| Acknowledgement    | Within **72 hours**   |
| Status update      | After initial triage  |
| Fix / mitigation   | Coordinated with you  |

You should receive an acknowledgement within **72 hours** of sending your
report. If you do not hear back within that window, please follow up once by
email — spam filters happen.

## Disclosure Policy

We follow **coordinated disclosure**:

1. We confirm the issue and work on a fix.
2. We agree on a disclosure date with you, allowing time for a release or patch.
3. Once the fix is available, we publish the advisory and credit you in the
   release notes.
4. If you prefer to remain **anonymous**, just say so — we will omit your name.

We ask that you do not disclose the vulnerability publicly until a fix is
released or we have agreed on a disclosure date.

## Scope

This is a **Server-Driven UI starter**. Please keep reports within scope:

**In scope (app layer):**

- Injection or unsafe rendering through section/component props
- Authorization / data exposure issues in the Next.js app or API routes
- Unsafe deserialization or rendering of database-driven content
- Dependency vulnerabilities affecting this project's code

**Out of scope:**

- Issues in your own **user-hosted MongoDB** deployment or its configuration
  (network exposure, authentication setup, TLS, access control on the DB host)
- Environment-specific misconfigurations (`.env.local` values, cloud IAM, VPC)
- Social engineering, denial-of-service, or physical attacks
- Reports that require access to data or systems we do not control

If a report is out of scope, we will tell you so in our reply.

## Questions

Security questions that are **not** vulnerabilities (e.g. "how do I rotate my
`MONGO_URI`?") are welcome as regular GitHub issues or via email.
