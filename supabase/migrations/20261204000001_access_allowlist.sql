-- Step 1 – Access: only addresses in the allowlist may sign in.
-- Run once in the Supabase SQL editor (or with the Supabase CLI).

-- 1) Allowlist of e-mail addresses (stored lower-case).
create table public.allowed_emails (
  email text primary key
    check (email = lower(email) and email like '_%@_%'),
  created_at timestamptz not null default now()
);

-- RLS on, and no policies: nobody can read or change the list through the API.
-- Only the database owner (SQL editor) and the functions below can use it.
alter table public.allowed_emails enable row level security;
revoke all on table public.allowed_emails from anon, authenticated;

-- 2) Auth hook: refuses to create an account for an address that is not allowed.
--    Enable it in Dashboard > Authentication > Hooks > "Before User Created".
create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.allowed_emails
    where email = lower(event -> 'user' ->> 'email')
  ) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      -- Keep in sync with HOOK_REFUSAL_MESSAGE in src/app/auth/callback/route.ts.
      'message', 'Indirizzo non autorizzato.'
    )
  );
end;
$$;

revoke execute on function public.hook_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;

-- 3) Checked by the app on every protected request, so removing an address
--    from the list also locks out an account that already exists.
create or replace function public.is_current_user_allowed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.allowed_emails
    where email = lower(auth.jwt() ->> 'email')
  );
$$;

revoke execute on function public.is_current_user_allowed() from public, anon;
grant execute on function public.is_current_user_allowed() to authenticated;
