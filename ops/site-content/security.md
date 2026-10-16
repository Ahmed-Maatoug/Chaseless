# Security at Chaseless

Chaseless is an early-stage product. This page lists only measures that are actually in place today.

## Accounts and sessions

- **Passwords** are hashed with scrypt and a random per-user salt. They're never stored in plain text.
- **Session cookie (`sid`)** is HTTP-only, `SameSite=Lax`, Secure in production, and expires after 7 days.
- **Password reset links** are single-use and expire after 1 hour. Only a hash of the reset token is stored.

## Cookies we set

| Cookie | Purpose | Lifetime |
|---|---|---|
| `sid` | Keeps you signed in | 7 days |
| `cq` | Counts AI assist uses on the public demo (signed) | 2 days |
| `owner` | Internal: lets the site owner bypass the demo AI limit | 30 days |

All three are HTTP-only. We don't use analytics or advertising cookies.

## Browser protections

- **Content Security Policy:** scripts load only from our own origin, and the browser connects only to our own origin. Framing by other sites is blocked (`frame-ancestors 'none'`).
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a Permissions-Policy that disables camera, geolocation, payment and USB.

## Hosting

The app is hosted on Vercel in Frankfurt, Germany (EU region `fra1`).

## AI assist

AI assist is opt-in and off by default. When you turn it on, email addresses and phone numbers are masked before any text is sent to the AI provider (Google Gemini). AI never sends emails.

## Opt-outs

Addresses that opt out are kept only as a SHA-256 hash on a suppression list, so we can block future emails without storing the address in readable form.

## What we don't claim

We don't currently hold SOC 2 or ISO 27001 certification and haven't had an independent penetration test. We'll update this page if that changes.

## Responsible disclosure

If you find a security issue, please email [thunderlock3@gmail.com](mailto:thunderlock3@gmail.com?subject=Security%20report) with steps to reproduce. Please don't access other users' data or disrupt the service while testing. We'll acknowledge your report and keep you updated.
