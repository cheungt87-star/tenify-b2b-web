# Tenify B2B Web

Next.js site for Tenify consumer marketing plus **B2B company accounts** (accounts-first; Stripe later).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill Supabase URL, anon key, service role
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Apply the Tenify-app migration `031_b2b_company_roles.sql` on the shared Supabase project before using signup.

## B2B routes

| Path | Purpose |
|------|---------|
| `/for-businesses` | Marketing + CTA to signup |
| `/for-businesses/signup` | Create company + first admin |
| `/account` | Logged-in portal (team, company logo/name) |
| `/invite/[token]` | Accept invite (seat-checked) |

## Structure

- `app/` — App Router pages + B2B APIs
- `components/b2b/` — signup, account portal, invites
- `lib/` — plans, company auth, Supabase clients
- `docs/` — PRD, pricing, brand guidelines

Stripe billing is deferred; signup stores `plan` + `seat_limit` and sets `subscription_status = active`.
