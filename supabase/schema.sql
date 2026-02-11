-- Mesh Database Schema
-- Run this in Supabase SQL Editor

-- Enable pgvector
create extension if not exists vector with schema extensions;

-- ============================================
-- USERS
-- ============================================
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  bio text default '',
  interests text[] default '{}',
  location text default '',
  embedding vector(1536),
  discoverable boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.users enable row level security;

create policy "Users can view all profiles" on public.users
  for select using (true);

create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.users
  for insert with check (auth.uid() = id);

-- ============================================
-- FOLLOWS
-- ============================================
create table public.follows (
  follower_id uuid references public.users(id) on delete cascade,
  following_id uuid references public.users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (follower_id, following_id)
);

alter table public.follows enable row level security;

create policy "Anyone can view follows" on public.follows
  for select using (true);

create policy "Users can follow" on public.follows
  for insert with check (auth.uid() = follower_id);

create policy "Users can unfollow" on public.follows
  for delete using (auth.uid() = follower_id);

-- ============================================
-- POSTS
-- ============================================
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.users(id) on delete cascade not null,
  content text not null,
  type text check (type in ('post', 'census')) default 'post',
  media_urls text[] default '{}',
  created_at timestamptz default now()
);

alter table public.posts enable row level security;

create policy "Anyone can view posts" on public.posts
  for select using (true);

create policy "Users can create posts" on public.posts
  for insert with check (auth.uid() = author_id);

create policy "Users can delete own posts" on public.posts
  for delete using (auth.uid() = author_id);

-- ============================================
-- CENSUS OPTIONS
-- ============================================
create table public.census_options (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade not null,
  option_text text not null,
  vote_count integer default 0
);

alter table public.census_options enable row level security;

create policy "Anyone can view census options" on public.census_options
  for select using (true);

create policy "Post author can create options" on public.census_options
  for insert with check (
    auth.uid() = (select author_id from public.posts where id = post_id)
  );

-- ============================================
-- CENSUS VOTES
-- ============================================
create table public.census_votes (
  user_id uuid references public.users(id) on delete cascade,
  option_id uuid references public.census_options(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, post_id)
);

alter table public.census_votes enable row level security;

create policy "Anyone can view votes" on public.census_votes
  for select using (true);

create policy "Users can vote" on public.census_votes
  for insert with check (auth.uid() = user_id);

-- ============================================
-- CONVERSATIONS
-- ============================================
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now()
);

alter table public.conversations enable row level security;

create policy "Authenticated users can create conversations" on public.conversations
  for insert with check (auth.uid() is not null);

-- ============================================
-- CONVERSATION PARTICIPANTS
-- ============================================
create table public.conversation_participants (
  conversation_id uuid references public.conversations(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  primary key (conversation_id, user_id)
);

alter table public.conversation_participants enable row level security;

create policy "Participants can view" on public.conversation_participants
  for select using (
    conversation_id in (
      select conversation_id from public.conversation_participants cp
      where cp.user_id = auth.uid()
    )
  );

create policy "Authenticated users can add participants" on public.conversation_participants
  for insert with check (auth.uid() is not null);

-- Conversations select policy (after conversation_participants exists)
create policy "Participants can view conversations" on public.conversations
  for select using (
    id in (
      select conversation_id from public.conversation_participants
      where user_id = auth.uid()
    )
  );

-- ============================================
-- MESSAGES
-- ============================================
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references public.users(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);

alter table public.messages enable row level security;

create policy "Participants can view messages" on public.messages
  for select using (
    conversation_id in (
      select conversation_id from public.conversation_participants
      where user_id = auth.uid()
    )
  );

create policy "Participants can send messages" on public.messages
  for insert with check (
    auth.uid() = sender_id and
    conversation_id in (
      select conversation_id from public.conversation_participants
      where user_id = auth.uid()
    )
  );

-- ============================================
-- RALLIES
-- ============================================
create table public.rallies (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  description text not null,
  category text not null,
  location text default '',
  proposed_date timestamptz,
  min_participants integer default 2,
  max_participants integer,
  status text check (status in ('gathering_interest', 'confirmed', 'completed', 'cancelled')) default 'gathering_interest',
  embedding vector(1536),
  created_at timestamptz default now()
);

alter table public.rallies enable row level security;

create policy "Anyone can view rallies" on public.rallies
  for select using (true);

create policy "Users can create rallies" on public.rallies
  for insert with check (auth.uid() = creator_id);

create policy "Creators can update rallies" on public.rallies
  for update using (auth.uid() = creator_id);

-- ============================================
-- RALLY PARTICIPANTS
-- ============================================
create table public.rally_participants (
  rally_id uuid references public.rallies(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  status text check (status in ('interested', 'committed')) default 'interested',
  created_at timestamptz default now(),
  primary key (rally_id, user_id)
);

alter table public.rally_participants enable row level security;

create policy "Anyone can view rally participants" on public.rally_participants
  for select using (true);

create policy "Users can join rallies" on public.rally_participants
  for insert with check (auth.uid() = user_id);

create policy "Users can update their participation" on public.rally_participants
  for update using (auth.uid() = user_id);

create policy "Users can leave rallies" on public.rally_participants
  for delete using (auth.uid() = user_id);

-- ============================================
-- CONNECTIONS LOG
-- ============================================
create table public.connections_log (
  id uuid primary key default gen_random_uuid(),
  user_a_id uuid references public.users(id) on delete cascade,
  user_b_id uuid references public.users(id) on delete cascade,
  source text check (source in ('agent_match', 'search', 'rally')) default 'search',
  created_at timestamptz default now()
);

alter table public.connections_log enable row level security;

create policy "Anyone can view connections" on public.connections_log
  for select using (true);

create policy "Authenticated users can log connections" on public.connections_log
  for insert with check (auth.uid() is not null);

-- ============================================
-- INDEXES
-- ============================================
create index idx_posts_created_at on public.posts(created_at desc);
create index idx_posts_author on public.posts(author_id);
create index idx_messages_conversation on public.messages(conversation_id, created_at);
create index idx_rallies_status on public.rallies(status);
create index idx_rallies_category on public.rallies(category);
create index idx_rally_participants_rally on public.rally_participants(rally_id);
create index idx_follows_follower on public.follows(follower_id);
create index idx_follows_following on public.follows(following_id);
create index idx_connections_log_created on public.connections_log(created_at desc);

-- Vector indexes (use after seeding data — need rows to build)
-- create index idx_users_embedding on public.users using hnsw (embedding vector_cosine_ops);
-- create index idx_rallies_embedding on public.rallies using hnsw (embedding vector_cosine_ops);

-- ============================================
-- RPC FUNCTIONS
-- ============================================

-- Match users by embedding similarity
create or replace function match_users(
  query_embedding vector(1536),
  match_count int default 10,
  exclude_id uuid default null
)
returns table (
  id uuid,
  email text,
  username text,
  display_name text,
  avatar_url text,
  bio text,
  interests text[],
  location text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    u.id,
    u.email,
    u.username,
    u.display_name,
    u.avatar_url,
    u.bio,
    u.interests,
    u.location,
    1 - (u.embedding <=> query_embedding) as similarity
  from public.users u
  where u.embedding is not null
    and u.discoverable = true
    and (exclude_id is null or u.id != exclude_id)
  order by u.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Match rallies by embedding similarity
create or replace function match_rallies(
  query_embedding vector(1536),
  match_count int default 10
)
returns table (
  id uuid,
  title text,
  description text,
  category text,
  location text,
  proposed_date timestamptz,
  min_participants int,
  max_participants int,
  status text,
  creator_id uuid,
  created_at timestamptz,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    r.id,
    r.title,
    r.description,
    r.category,
    r.location,
    r.proposed_date,
    r.min_participants,
    r.max_participants,
    r.status,
    r.creator_id,
    r.created_at,
    1 - (r.embedding <=> query_embedding) as similarity
  from public.rallies r
  where r.embedding is not null
    and r.status = 'gathering_interest'
  order by r.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Get conversation with last message
create or replace function get_user_conversations(p_user_id uuid)
returns table (
  conversation_id uuid,
  conversation_created_at timestamptz,
  other_user_id uuid,
  other_username text,
  other_display_name text,
  other_avatar_url text,
  other_bio text,
  other_interests text[],
  other_location text,
  last_message_content text,
  last_message_created_at timestamptz,
  last_message_sender_id uuid
)
language plpgsql
as $$
begin
  return query
  select
    c.id as conversation_id,
    c.created_at as conversation_created_at,
    ou.id as other_user_id,
    ou.username as other_username,
    ou.display_name as other_display_name,
    ou.avatar_url as other_avatar_url,
    ou.bio as other_bio,
    ou.interests as other_interests,
    ou.location as other_location,
    lm.content as last_message_content,
    lm.created_at as last_message_created_at,
    lm.sender_id as last_message_sender_id
  from public.conversations c
  join public.conversation_participants cp1 on cp1.conversation_id = c.id and cp1.user_id = p_user_id
  join public.conversation_participants cp2 on cp2.conversation_id = c.id and cp2.user_id != p_user_id
  join public.users ou on ou.id = cp2.user_id
  left join lateral (
    select m.content, m.created_at, m.sender_id
    from public.messages m
    where m.conversation_id = c.id
    order by m.created_at desc
    limit 1
  ) lm on true
  order by coalesce(lm.created_at, c.created_at) desc;
end;
$$;

-- Get community stats
create or replace function get_community_stats()
returns json
language plpgsql
as $$
declare
  result json;
begin
  select json_build_object(
    'total_connections', (select count(*) from public.connections_log),
    'connections_this_week', (select count(*) from public.connections_log where created_at > now() - interval '7 days'),
    'connections_this_month', (select count(*) from public.connections_log where created_at > now() - interval '30 days'),
    'total_rallies', (select count(*) from public.rallies),
    'confirmed_rallies', (select count(*) from public.rallies where status = 'confirmed'),
    'completed_rallies', (select count(*) from public.rallies where status = 'completed'),
    'active_users', (select count(*) from public.users where updated_at > now() - interval '30 days')
  ) into result;
  return result;
end;
$$;
