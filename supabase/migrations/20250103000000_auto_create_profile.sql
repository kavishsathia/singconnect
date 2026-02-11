-- Auto-create a public.users profile when a new auth user is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email, username, display_name, bio, interests, location)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'username', replace(split_part(new.email, '@', 1), '.', '') || substr(new.id::text, 1, 4)),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    '',
    '{}',
    ''
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
