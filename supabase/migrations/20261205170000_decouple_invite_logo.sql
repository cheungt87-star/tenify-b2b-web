-- Invites no longer require a company logo.
-- Report creation for a company requires logo_url (DB trigger).

-- ---------------------------------------------------------------------------
-- join_company_via_invite: drop logo gate; keep domain + seats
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
  'Atomically join a company via invite token. Locks company row FOR UPDATE. Domain + seats only; logo not required. Email from auth.users only.';

-- ---------------------------------------------------------------------------
-- Block company report creation until logo_url is set (works under service role)
-- ---------------------------------------------------------------------------
create or replace function public.enforce_company_logo_on_inspection()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_logo text;
begin
  if NEW.company_id is null then
    return NEW;
  end if;

  select c.logo_url into v_logo
  from public.companies c
  where c.id = NEW.company_id;

  if v_logo is null or v_logo = '' then
    raise exception 'company_logo_required' using errcode = 'P0001';
  end if;

  return NEW;
end;
$$;

drop trigger if exists inspections_require_company_logo on public.inspections;

create trigger inspections_require_company_logo
  before insert on public.inspections
  for each row
  execute function public.enforce_company_logo_on_inspection();

comment on function public.enforce_company_logo_on_inspection() is
  'Rejects inspection inserts for a company when companies.logo_url is null or empty.';
