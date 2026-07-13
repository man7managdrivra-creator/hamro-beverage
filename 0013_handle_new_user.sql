-- ============================================================================
-- HAMRO Beverage — 0013: Auto-provision profile + customer row on signup
-- Runs AFTER seed data so the manual seed inserts into auth.users (migration
-- 0012) never collide with this trigger. From this point forward, every real
-- signup through Supabase Auth automatically gets a profile, a customer row,
-- and a 'customer' role — the app never has to do this client-side.
-- ============================================================================

create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, email, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email, new.raw_user_meta_data->>'phone')
  on conflict (id) do nothing;

  insert into customers (id, date_of_birth)
  values (new.id, (new.raw_user_meta_data->>'date_of_birth')::date)
  on conflict (id) do nothing;

  insert into user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

create trigger trg_handle_new_user
  after insert on auth.users
  for each row execute function handle_new_user();
