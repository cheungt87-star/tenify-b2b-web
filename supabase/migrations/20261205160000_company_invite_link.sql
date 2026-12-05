-- Company-wide invite link, domain lock, join RPC, portal event allowlist.
-- Apply on the shared Supabase project (same as prior b2b web migrations).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- companies: invite_token + allowed_domain
-- ---------------------------------------------------------------------------
alter table public.companies
  add column if not exists invite_token text;

alter table public.companies
  add column if not exists allowed_domain text;

-- Backfill before NOT NULL / unique (128-bit CSPRNG → base64url)
update public.companies
set invite_token = rtrim(
  translate(encode(gen_random_bytes(16), 'base64'), '+/', '-_'),
  '='
)
where invite_token is null or invite_token = '';

alter table public.companies
  alter column invite_token set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'companies_invite_token_key'
  ) then
    alter table public.companies
      add constraint companies_invite_token_key unique (invite_token);
  end if;
end $$;

create index if not exists companies_invite_token_idx
  on public.companies (invite_token);

comment on column public.companies.invite_token is
  'Plain CSPRNG join token (128-bit base64url). Readable only via service role / admin APIs.';
comment on column public.companies.allowed_domain is
  'When set, join emails must match this exact domain (case-insensitive). Null = unlocked.';

-- Token must not be readable by JWT clients (admin UI uses service-role API routes).
revoke select (invite_token) on public.companies from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Join rate limit (IP hash keyed)
-- ---------------------------------------------------------------------------
create table if not exists public.b2b_join_rate_limits (
  key text primary key,
  hits integer not null default 0,
  window_started_at timestamptz not null default now()
);

alter table public.b2b_join_rate_limits enable row level security;

-- ---------------------------------------------------------------------------
-- Atomic join: lock company, check logo/domain/seats, attach member as general
-- Email is taken from auth.users for p_user_id — never from a client parameter.
-- ---------------------------------------------------------------------------
create or replace function public.join_company_via_invite(
  p_invite_token text,
  p_user_id uuid,
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_job_title text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company public.companies%rowtype;
  v_email text;
  v_domain text;
  v_member_count integer;
  v_existing public.users%rowtype;
begin
  if p_invite_token is null or length(trim(p_invite_token)) = 0 then
    raise exception 'invalid_invite' using errcode = 'P0001';
  end if;
  if p_user_id is null then
    raise exception 'invalid_user' using errcode = 'P0001';
  end if;

  select email::text into v_email
  from auth.users
  where id = p_user_id;

  if v_email is null or v_email = '' then
    raise exception 'invalid_user' using errcode = 'P0001';
  end if;

  v_email := lower(trim(v_email));
  v_domain := split_part(v_email, '@', 2);

  select * into v_company
  from public.companies
  where invite_token = p_invite_token
  for update;

  if not found then
    raise exception 'invalid_invite' using errcode = 'P0001';
  end if;

  if v_company.logo_url is null or v_company.logo_url = '' then
    raise exception 'invalid_invite' using errcode = 'P0001';
  end if;

  if v_company.allowed_domain is not null
     and lower(v_company.allowed_domain) is distinct from lower(v_domain) then
    raise exception 'domain_mismatch' using errcode = 'P0001';
  end if;

  select count(*)::integer into v_member_count
  from public.users u
  where u.company_id = v_company.id
    and u.status is distinct from 'disabled';

  if v_company.seat_limit is not null and v_member_count >= v_company.seat_limit then
    raise exception 'seats_full' using errcode = 'P0001';
  end if;

  select * into v_existing
  from public.users
  where id = p_user_id;

  if found then
    if v_existing.company_id is not null then
      raise exception 'already_member' using errcode = 'P0001';
    end if;

    update public.users
    set
      first_name = coalesce(nullif(trim(p_first_name), ''), first_name),
      last_name = coalesce(nullif(trim(p_last_name), ''), last_name),
      phone = coalesce(nullif(trim(p_phone), ''), phone),
      job_title = coalesce(nullif(trim(p_job_title), ''), job_title),
      company_id = v_company.id,
      role = 'general',
      status = 'active',
      account_type = 'b2b',
      updated_at = now()
    where id = p_user_id;
  else
    insert into public.users (
      id, first_name, last_name, email, phone, job_title,
      company_id, role, status, account_type
    ) values (
      p_user_id,
      left(coalesce(nullif(trim(p_first_name), ''), 'Member'), 60),
      left(coalesce(nullif(trim(p_last_name), ''), 'Member'), 60),
      v_email,
      nullif(trim(p_phone), ''),
      nullif(trim(p_job_title), ''),
      v_company.id,
      'general',
      'active',
      'b2b'
    );
  end if;

  return jsonb_build_object(
    'company_id', v_company.id,
    'company_name', v_company.name
  );
end;
$$;

revoke all on function public.join_company_via_invite(text, uuid, text, text, text, text) from public;
grant execute on function public.join_company_via_invite(text, uuid, text, text, text, text) to service_role;

comment on function public.join_company_via_invite(text, uuid, text, text, text, text) is
  'Atomically join a company via invite token. Locks company row FOR UPDATE. Email from auth.users only.';

-- ---------------------------------------------------------------------------
-- Extend log_app_events allowlist with portal events
-- ---------------------------------------------------------------------------
create or replace function public.log_app_events(p_events jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_len int;
  v_item jsonb;
  v_name text;
  v_props jsonb;
  v_id uuid;
  v_report_id uuid;
  v_occurred_at timestamptz;
  v_anon_ok text[] := array[
    'auth_attempted',
    'auth_failed',
    'signup_account_created',
    'member_joined_via_link'
  ];
  v_allowlist text[] := array[
    'auth_attempted',
    'auth_failed',
    'signup_account_created',
    'signup_completed',
    'report_started',
    'report_review_reached',
    'report_completed',
    'report_save_failed',
    'report_shared',
    'report_deleted',
    'logo_uploaded',
    'invite_link_copied',
    'invite_link_reset',
    'domain_lock_changed',
    'member_joined_via_link',
    'member_role_changed',
    'member_removed'
  ];
begin
  if p_events is null or jsonb_typeof(p_events) <> 'array' then
    raise exception 'p_events must be a JSON array' using errcode = '22023';
  end if;

  v_len := jsonb_array_length(p_events);
  if v_len > 50 then
    raise exception 'Too many events (max 50)' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(p_events)
  loop
    v_name := v_item ->> 'event_name';
    if v_name is null or not (v_name = any (v_allowlist)) then
      continue;
    end if;

    if v_uid is null and not (v_name = any (v_anon_ok)) then
      continue;
    end if;

    v_props := coalesce(v_item -> 'props', '{}'::jsonb);
    if jsonb_typeof(v_props) <> 'object' then
      v_props := '{}'::jsonb;
    end if;
    if octet_length(v_props::text) > 2048 then
      continue;
    end if;

    if nullif(v_item ->> 'uid', '') is not null then
      begin
        if v_uid is null or (v_item ->> 'uid')::uuid is distinct from v_uid then
          continue;
        end if;
      exception when others then
        continue;
      end;
    end if;

    begin
      v_id := (v_item ->> 'id')::uuid;
    exception when others then
      continue;
    end;
    if v_id is null then
      continue;
    end if;

    begin
      v_occurred_at := (v_item ->> 'occurred_at')::timestamptz;
    exception when others then
      continue;
    end;
    if v_occurred_at is null then
      continue;
    end if;

    v_report_id := null;
    if nullif(v_item ->> 'report_id', '') is not null then
      begin
        v_report_id := (v_item ->> 'report_id')::uuid;
      exception when others then
        v_report_id := null;
      end;
    end if;

    insert into public.app_events (
      id, user_id, event_name, report_id, props, app_version, platform, occurred_at
    ) values (
      v_id,
      v_uid,
      v_name,
      v_report_id,
      v_props,
      nullif(v_item ->> 'app_version', ''),
      nullif(v_item ->> 'platform', ''),
      v_occurred_at
    )
    on conflict (id) do nothing;
  end loop;
end;
$$;

revoke all on function public.log_app_events(jsonb) from public;
grant execute on function public.log_app_events(jsonb) to anon, authenticated, service_role;
