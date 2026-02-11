-- Make all insert policies fully permissive

-- users
drop policy "Users can insert own profile" on public.users;
create policy "Users can insert own profile" on public.users
  for insert with check (true);

-- follows
drop policy "Users can follow" on public.follows;
create policy "Users can follow" on public.follows
  for insert with check (true);

-- posts
drop policy "Users can create posts" on public.posts;
create policy "Users can create posts" on public.posts
  for insert with check (true);

-- census_options
drop policy "Post author can create options" on public.census_options;
create policy "Post author can create options" on public.census_options
  for insert with check (true);

-- census_votes
drop policy "Users can vote" on public.census_votes;
create policy "Users can vote" on public.census_votes
  for insert with check (true);

-- conversations
drop policy "Authenticated users can create conversations" on public.conversations;
create policy "Authenticated users can create conversations" on public.conversations
  for insert with check (true);

-- conversation_participants
drop policy "Authenticated users can add participants" on public.conversation_participants;
create policy "Authenticated users can add participants" on public.conversation_participants
  for insert with check (true);

-- messages
drop policy "Participants can send messages" on public.messages;
create policy "Participants can send messages" on public.messages
  for insert with check (true);

-- rallies
drop policy "Users can create rallies" on public.rallies;
create policy "Users can create rallies" on public.rallies
  for insert with check (true);

-- rally_participants
drop policy "Users can join rallies" on public.rally_participants;
create policy "Users can join rallies" on public.rally_participants
  for insert with check (true);

-- connections_log
drop policy "Authenticated users can log connections" on public.connections_log;
create policy "Authenticated users can log connections" on public.connections_log
  for insert with check (true);
