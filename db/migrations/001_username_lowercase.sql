-- Review existing rows for collisions before applying these constraints.
-- Registration normalizes email and username before insertion.
alter table public.users
  add constraint users_username_lowercase_check
  check (username = lower(username));
