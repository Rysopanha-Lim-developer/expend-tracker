-- Rate limiting for login and registration.
-- One row per limited key, for example "login-email:<email>", "login-ip:<ip>" or "register-ip:<ip>".
-- Stored in Postgres so limits hold across serverless instances.
create table if not exists public.login_attempts (
  key text primary key,
  attempts integer not null default 0 check (attempts >= 0),
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);

-- Match the other tables: RLS on with no policies, and no Data API access.
alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;
