-- Make ALL RLS policies fully permissive for all operations

-- users
drop policy if exists "Users can view all profiles" on public.users;
drop policy if exists "Users can update own profile" on public.users;
create policy "Users can view all profiles" on public.users for select using (true);
create policy "Users can update own profile" on public.users for update using (true);

-- follows
drop policy if exists "Anyone can view follows" on public.follows;
drop policy if exists "Users can unfollow" on public.follows;
create policy "Anyone can view follows" on public.follows for select using (true);
create policy "Users can unfollow" on public.follows for delete using (true);

-- posts
drop policy if exists "Anyone can view posts" on public.posts;
drop policy if exists "Users can delete own posts" on public.posts;
create policy "Anyone can view posts" on public.posts for select using (true);
create policy "Users can delete own posts" on public.posts for delete using (true);

-- census_options
drop policy if exists "Anyone can view census options" on public.census_options;
create policy "Anyone can view census options" on public.census_options for select using (true);

-- census_votes
drop policy if exists "Anyone can view votes" on public.census_votes;
create policy "Anyone can view votes" on public.census_votes for select using (true);

-- conversations
drop policy if exists "Participants can view conversations" on public.conversations;
create policy "Participants can view conversations" on public.conversations for select using (true);

-- conversation_participants
drop policy if exists "Participants can view" on public.conversation_participants;
create policy "Participants can view" on public.conversation_participants for select using (true);

-- messages
drop policy if exists "Participants can view messages" on public.messages;
create policy "Participants can view messages" on public.messages for select using (true);

-- rallies
drop policy if exists "Anyone can view rallies" on public.rallies;
drop policy if exists "Creators can update rallies" on public.rallies;
create policy "Anyone can view rallies" on public.rallies for select using (true);
create policy "Creators can update rallies" on public.rallies for update using (true);

-- rally_participants
drop policy if exists "Anyone can view rally participants" on public.rally_participants;
drop policy if exists "Users can update their participation" on public.rally_participants;
drop policy if exists "Users can leave rallies" on public.rally_participants;
create policy "Anyone can view rally participants" on public.rally_participants for select using (true);
create policy "Users can update their participation" on public.rally_participants for update using (true);
create policy "Users can leave rallies" on public.rally_participants for delete using (true);

-- connections_log
drop policy if exists "Anyone can view connections" on public.connections_log;
create policy "Anyone can view connections" on public.connections_log for select using (true);
