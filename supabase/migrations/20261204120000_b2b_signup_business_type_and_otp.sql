-- B2B signup stepper: business type on companies + hashed email OTP store.
-- Run in the Supabase SQL editor (or `supabase db push`) for project
-- mopoqxfcotgafwnuxlex before / with deploying the signup change.

alter table public.companies
  add column if not exists business_type text;

alter table public.companies
  add column if not exists business_type_other text;

alter table public.companies
  drop constraint if exists companies_business_type_check;

alter table public.companies
  add constraint companies_business_type_check
  check (
    business_type is null
    or business_type in (
      'property_management',
      'real_estate_agency',
      'landlord_or_owner',
      'facilities_management',
      'other'
    )
  );

alter table public.companies
  drop constraint if exists companies_business_type_other_length;

alter table public.companies
  add constraint companies_business_type_other_length
  check (
    business_type_other is null
    or char_length(business_type_other) between 1 and 80
  );

create table if not exists public.b2b_signup_otps (
  email text primary key,
  code_hash text not null,
  attempts integer not null default 0,
  expires_at timestamptz not null,
  last_sent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists b2b_signup_otps_expires_at_idx
  on public.b2b_signup_otps (expires_at);

alter table public.b2b_signup_otps enable row level security;
