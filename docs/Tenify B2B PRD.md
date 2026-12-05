# Tenify B2B PRD

*Last updated: 2026-03-04 | Owner: Lord Tak*

---

## 1. Overview

**Tenify B2B** extends the Tenify inspection product to letting agencies and property management companies who hold the ongoing management mandate for a portfolio of properties on behalf of landlords, and who run their own pre-move-in inspections as part of that relationship. Unlike the core Tenify marketplace (customer books → freelance agent claims and completes the inspection), B2B users work entirely within their own managed portfolio: they create inspection reports on demand, with no booking step, and the resulting PDF report carries their own company branding rather than Tenify's.

B2B users conduct inspections using the same mobile inspection app as certified Tenify agents (guided room → item → assessment → completion flow), but sign up and pay for access entirely through the web — the app itself is a free download with no registration or payment capability, to stay compliant with Apple App Store rules.

---

## 2. Problem

Letting agencies and management companies that manage properties on behalf of landlords currently run pre-move-in inspections manually — notes on paper, photos in a camera roll, inconsistent write-ups — with no independent, structured, defensible record. They don't have a booking to attach an inspection to (the property is already theirs to manage, not a one-off job won through Tenify), so a booking-first tool doesn't fit their workflow. They also need the output to look like *their* report, not a third-party Tenify report, since they hold the ongoing client relationship with the landlord.

---

## 3. Target Users

- **Letting agencies** — full-service agencies that, beyond finding tenants, also hold the ongoing property management mandate for the landlords they let on behalf of
- **Property management companies** — larger operators running inspections across a portfolio
- **Company admin** — owns billing (when enabled), manages the company's user list, and sets the report logo / company name
- **General user (company member)** — staff who log into the mobile app to conduct inspections under the company account

---

## 4. Goals

**In scope:**
- Self-serve web signup for letting agents / management companies (accounts-first; Stripe billing follows)
- Company account model supporting multiple users under one paying account (seat bands)
- Full contact capture on signup: company name, full name, job title, phone, email, password, seat plan
- Ability to create a new inspection report on demand, without a pre-existing booking
- Company logo applied automatically to every report generated under that company
- A free-to-download mobile app used only to log in and conduct inspections — no purchase or registration capability in-app
- Roles: **admin** and **general**; first signup user is admin; company must always retain at least one active admin
- Unique invite links with seat checks on create and on accept

**Non-goals:**
- Booking flow, agent marketplace, or commission structure (that's the core Tenify product — see `TFI_PRD.md`)
- In-app account registration, pricing display, or payment processing of any kind (App Store compliance — see Section 8)
- Multi-currency billing (single currency at launch)
- Per-report logo selection (logo is set once per company, not per report)
- Analytics / web report dashboard in the MVP account portal

---

## 5. Core Features

### Feature 1 — Web Signup & Company Account (Accounts-First)

- Company admin signs up on `tenify.ae/for-businesses` → `/for-businesses/signup`
- Signup captures: company name, full name, job title, contact phone, work email, password, seat count / plan
- Pricing is tiered by seat bands (Solo / Growth / Team). Custom (11+) is contact-sales, not self-serve
- **Accounts-first:** company is created with `subscription_status = active` and `plan` / `seat_limit` set from the seat picker. Stripe Checkout / recurring billing is deferred to a later phase (`stripe_customer_id` remains null until then)
- First signup user is always `role = admin` and `primary_contact_user_id`
- Company admin can invite additional users from `/account/team`, up to `seat_limit` (active members + pending invites)
- Each invite has a **unique link** (`/invite/[token]`); token is stored hashed. Seats are re-checked when the invite is opened/accepted
- Signup/invite enforces one account per email — an email already registered cannot join a second company
- Membership roles: `admin` | `general` (DB renamed from `agent` → `general`)
- Web portal MVP (`/account`): overview, team, company name + logo — no analytics dashboard, no Stripe customer portal yet

### Feature 2 — Company Account & Branding

- Only admins can update company name and upload/replace/remove logo
- Logo constraints: PNG / JPEG / WebP, max 2 MB, fixed report placement — no cropper or hard pixel-dimension checks (soft UX tip only)
- Logo stored in Supabase Storage `company-logos/{company_id}/logo.{ext}`
- Companies without a logo fall back to Tenify branding on reports
- Last-admin integrity: cannot demote, disable, or delete the last active admin

### Feature 3 — Ad-Hoc Inspection Creation (App)

- Users log into the mobile app with credentials created on the web
- "New Report" entry point lets the user manually enter property address, property type, and customer/tenant details — no pre-existing booking required
- Guided inspection flow reused from the core Tenify app
- Resulting inspection is tagged to the user's company and to `source: adhoc`
- B2B ad-hoc inspections are private to the company

### Feature 4 — Report Generation

- On completion, a structured PDF report is generated with the company's logo (if set)
- B2B reports are white-label (company brand replaces Tenify logo)

### Feature 5 — Access Enforcement

- App authenticates against accounts created on the web only
- If a company's subscription lapses (`past_due`/`canceled`), hard lockout with in-app error (enforced when Stripe phase ships)
- Seat limit: blocked invite/accept beyond plan seat count with a clear error
- Login screen includes a plain, non-tappable text hint pointing to tenify.ae

---

## 6. User Stories

### Company Admin

**US-B1 — Sign Up**
As a company admin, I want to sign up on the web with my company and contact details so that my company gets access without buying anything inside the app.

**US-B2 — Invite Team Members**
As a company admin, I want to invite other users via a unique link so that my team can conduct inspections under one subscription, within our seat limit.

**US-B3 — Set Company Logo & Name**
As a company admin, I want to set my company name and logo once so that they appear on every report my team generates.

**US-B4 — Manage Subscription** *(later — Stripe phase)*
As a company admin, I want to view and manage billing on the web.

### General (Company User)

**US-B5 — Log In**
As a company user, I want to log into the mobile app with credentials created on the web.

**US-B6 — Create a Report Without a Booking**
As a company user, I want to start a new inspection by entering property and customer details myself.

**US-B7 — Conduct a Guided Inspection**
As a company user, I want the same guided room/item flow as certified Tenify agents.

**US-B8 — Receive a Branded Report**
As a company user, I want the generated report to carry my company's logo automatically.

---

## 7. Data Structure

```javascript
Companies:
- id, name, logoUrl, logoStoragePath, primaryContactUserId,
  subscriptionStatus (active|past_due|canceled), stripeCustomerId, plan, seatLimit, customerType

Users:
- id, firstName, lastName, email (unique), phone, jobTitle,
  role (admin|general), companyId, accountType (b2b|b2c), status
  // email uniqueness — one account per email, one company per user

CompanyInvites:
- id, companyId, email, role (admin|general), tokenHash, expiresAt, status (pending|accepted|expired|revoked)

Inspections:
- id, companyId, source (adhoc), ...
```

---

## 8. App Store Compliance (iOS)

- No account creation, subscription/pricing display, or payment processing in the app
- All registration and (later) recurring billing happen on the web
- Login hint to tenify.ae must remain plain static text — never a link or button

---

## 9. Success Metrics

### Acquisition
| Metric | Description | Target |
|--------|-------------|--------|
| Web signup conversion rate | % of company signup page visitors who complete signup | ≥ 5% |
| Companies onboarded | Number of company accounts | 20 in Month 1 |

### Activation & Engagement
| Metric | Description | Target |
|--------|-------------|--------|
| Time to first report | From signup to first completed inspection | ≤ 3 days |
| Logo adoption rate | % of companies that set a custom logo | ≥ 80% |

### Retention & Revenue
| Metric | Description | Target |
|--------|-------------|--------|
| Monthly churn rate | % of company accounts canceling per month | ≤ 5% (after Stripe) |
| MRR from B2B | Recurring revenue from company subscriptions | Track from Stripe phase |

---

## 10. Open Questions

### Resolved Decisions

| # | Question | Decision |
|---|----------|----------|
| 1 | Pricing model | Tiered seat bands — Solo / Growth / Team; Custom = contact us |
| 2 | Subscription lapse behaviour | Hard lockout (Stripe phase) |
| 3 | Multi-company membership | One account per email; one company per user |
| 4 | Tenify admin visibility into B2B reports | No |
| 5 | Logo file constraints | PNG/JPEG/WebP, 2 MB max, no hard pixel checks |
| 6 | Seat limit enforcement | Block invite create + invite accept when full |
| 7 | Web portal scope | Accounts portal: team + company branding; no analytics |
| 8 | Membership role naming | `admin` / `general` (replaces `agent`) |
| 9 | Billing timing | Accounts-first now; Stripe Checkout later |
| 10 | Signup contact fields | Company name, full name, job title, phone, email, password, seats |

---

## 11. Milestones

### Phase 1a — Accounts (current)
- [x] Company admin can sign up on the web (no Stripe yet; plan + seat_limit stored)
- [x] Company admin can invite team members via unique seat-checked links
- [x] Company admin can upload a company logo and edit company name
- [x] Roles admin / general; first user admin; last-admin protected
- [ ] Stripe recurring billing + customer portal
- [ ] Company admin can view/manage subscription status via Stripe

### Phase 2 — App Access & Ad-Hoc Reports
- [ ] Company users can log into the mobile app with web-created credentials
- [ ] "New Report" ad-hoc creation flow
- [ ] Guided inspection flow reused from core Tenify app
- [x] Generated PDF report applies company logo automatically (app already supports B2B white-label)

### Phase 3 — Access Enforcement & Hardening
- [ ] Server-side enforcement of subscription status from Stripe webhooks
- [ ] Login screen text hint pointing to web signup
- [ ] App Store submission review against compliance checklist (Section 8)
