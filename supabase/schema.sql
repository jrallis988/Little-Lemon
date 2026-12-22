-- Vibe social schema draft for Supabase/Postgres.
-- Enable in Supabase SQL editor before creating UUID defaults:
-- create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  username text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz,
  is_active boolean not null default true,
  moderation_status text not null default 'ok'
    check (moderation_status in ('ok', 'warned', 'restricted', 'banned'))
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  username text not null unique,
  display_name text not null,
  pronouns text,
  bio text,
  location text,
  birthdate date,
  show_age boolean not null default false,
  avatar_url text,
  cover_url text,
  status_message text,
  online_status text not null default 'offline'
    check (online_status in ('online', 'away', 'offline')),
  last_active_at timestamptz not null default now(),
  member_since timestamptz not null default now(),
  profile_views integer not null default 0,
  friend_count integer not null default 0,
  interests text[] not null default '{}',
  favorite_music text[] not null default '{}',
  details jsonb not null default '{}'::jsonb,
  featured_friend_count integer not null default 8
    check (featured_friend_count in (4, 8, 12, 16)),
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  who_can_friend text not null default 'public'
    check (who_can_friend in ('public', 'friends', 'private')),
  who_can_message text not null default 'friends'
    check (who_can_message in ('public', 'friends', 'private')),
  who_can_comment text not null default 'friends'
    check (who_can_comment in ('public', 'friends', 'private')),
  who_can_view_photos text not null default 'public'
    check (who_can_view_photos in ('public', 'friends', 'private')),
  show_online_status boolean not null default true,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_themes (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  preset text not null default 'classic-blue',
  background_color text not null,
  background_image text,
  background_repeat text not null default 'no-repeat',
  background_position text not null default 'center top',
  primary_color text not null,
  secondary_color text not null,
  text_color text not null,
  link_color text not null,
  heading_font text not null,
  body_font text not null,
  border_style text not null default 'solid',
  card_transparency numeric(3, 2) not null default 0.96,
  header_image text,
  layout text not null default 'classic',
  module_order text[] not null default array[
    'about', 'details', 'interests', 'music', 'photos', 'blog', 'friends', 'comments'
  ],
  music_player_style text not null default 'compact',
  cursor_effect boolean not null default false,
  stickers text[] not null default '{}',
  display_mode text not null default 'retro',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_sections (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  section_key text not null,
  title text not null,
  body text,
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (profile_id, section_key)
);

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.users(id) on delete cascade,
  addressee_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (requester_id <> addressee_id),
  unique (requester_id, addressee_id)
);

create table if not exists public.featured_friends (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  friend_profile_id uuid not null references public.profiles(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (profile_id, friend_profile_id),
  unique (profile_id, position)
);

create table if not exists public.status_updates (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.users(id) on delete cascade,
  body text not null,
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  reaction_count integer not null default 0,
  comment_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.feed_items (
  id uuid primary key default gen_random_uuid(),
  type text not null
    check (type in ('status', 'friendship', 'blog', 'photo', 'music', 'comment')),
  actor_id uuid not null references public.users(id) on delete cascade,
  target_id uuid,
  body text not null,
  meta jsonb not null default '{}'::jsonb,
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  reaction_count integer not null default 0,
  comment_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  last_message_preview text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  last_read_at timestamptz,
  muted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  cover_photo_id uuid,
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  url text not null,
  caption text,
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  comment_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.albums
  add constraint albums_cover_photo_id_fkey
  foreign key (cover_photo_id) references public.photos(id) on delete set null
  deferrable initially deferred;

create table if not exists public.profile_comments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  author_id uuid not null references public.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text not null,
  mood text,
  currently_listening text,
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  comment_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  author_id uuid not null references public.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  artist text not null,
  cover_url text,
  audio_url text not null,
  is_featured boolean not null default false,
  position integer not null default 0,
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  track_ids uuid[] not null default '{}',
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  href text,
  actor_id uuid references public.users(id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.users(id) on delete cascade,
  blocked_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (blocker_id <> blocked_id),
  unique (blocker_id, blocked_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.users(id) on delete cascade,
  target_type text not null
    check (target_type in ('profile', 'message', 'photo', 'comment', 'blog_post')),
  target_id uuid not null,
  reason text not null,
  details text,
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  target_type text not null
    check (target_type in ('status', 'feed', 'photo', 'blog', 'comment')),
  target_id uuid not null,
  emoji text not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id, emoji)
);

create index if not exists profiles_username_idx on public.profiles (lower(username));
create index if not exists profiles_visibility_idx on public.profiles (visibility);
create index if not exists profiles_last_active_idx on public.profiles (last_active_at desc);
create index if not exists friendships_user_status_idx on public.friendships (requester_id, addressee_id, status);
create index if not exists featured_friends_profile_position_idx on public.featured_friends (profile_id, position);
create index if not exists feed_items_created_idx on public.feed_items (created_at desc);
create index if not exists conversation_members_user_idx on public.conversation_members (user_id);
create index if not exists messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index if not exists albums_profile_idx on public.albums (profile_id, visibility);
create index if not exists photos_profile_idx on public.photos (profile_id, visibility);
create index if not exists profile_comments_profile_created_idx on public.profile_comments (profile_id, created_at desc);
create index if not exists blog_posts_author_created_idx on public.blog_posts (author_id, created_at desc);
create index if not exists blog_posts_visibility_idx on public.blog_posts (visibility);
create index if not exists blog_comments_post_created_idx on public.blog_comments (post_id, created_at desc);
create index if not exists music_tracks_profile_position_idx on public.music_tracks (profile_id, position);
create index if not exists notifications_user_read_created_idx on public.notifications (user_id, read, created_at desc);
create index if not exists blocks_blocker_idx on public.blocks (blocker_id);
create index if not exists reports_target_idx on public.reports (target_type, target_id);
create index if not exists reactions_target_idx on public.reactions (target_type, target_id);

-- Schools, live vibes (Loop), and groups/circles
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  state text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  school_id uuid not null references public.schools(id),
  grade text not null,
  status text not null default 'pending'
    check (status in ('pending', 'verified')),
  method text not null
    check (method in ('school_email', 'code', 'demo')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.vibe_moments (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  category text not null,
  status text not null default 'live'
    check (status in ('live', 'starting_soon', 'ended')),
  cover_url text,
  location_name text not null,
  distance_label text,
  school_id uuid references public.schools(id),
  starts_at timestamptz not null,
  ends_at timestamptz,
  description text,
  visibility text not null default 'school'
    check (visibility in ('school', 'friends', 'public')),
  created_at timestamptz not null default now()
);

create table if not exists public.vibe_attendees (
  vibe_id uuid not null references public.vibe_moments(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  is_here_now boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (vibe_id, user_id)
);

create table if not exists public.circle_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  cover_url text,
  school_id uuid references public.schools(id),
  owner_id uuid not null references public.users(id) on delete cascade,
  visibility text not null default 'school'
    check (visibility in ('public', 'school', 'private')),
  kind text not null default 'hangout'
    check (kind in ('club', 'team', 'hangout', 'interest')),
  created_at timestamptz not null default now()
);

create table if not exists public.circle_group_members (
  group_id uuid not null references public.circle_groups(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.photo_sets (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  mood text,
  caption text,
  photo_urls text[] not null default '{}',
  visibility text not null default 'friends'
    check (visibility in ('public', 'friends', 'private')),
  created_at timestamptz not null default now()
);

create index if not exists vibe_moments_status_starts_idx on public.vibe_moments (status, starts_at desc);
create index if not exists vibe_moments_school_idx on public.vibe_moments (school_id);
create index if not exists circle_groups_school_idx on public.circle_groups (school_id);
create index if not exists photo_sets_profile_idx on public.photo_sets (profile_id, created_at desc);

-- RLS recommendations:
-- alter table public.<table> enable row level security;
-- users: users can select/update their own row; service role handles moderation.
-- profiles/profile_themes/profile_sections: public can select public rows; friends can select friends rows
--   via an accepted friendship exists() check; owners can select/insert/update/delete their own rows.
-- friendships: participants can select rows involving themselves; requester inserts pending rows;
--   addressee updates pending rows to accepted/declined; either participant can delete accepted rows.
-- featured_friends: readable when parent profile is readable; owner manages their own profile's rows.
-- status_updates/feed_items/blog_posts/albums/photos/music_tracks/playlists: select by visibility
--   (public/friends/owner); authors/owners insert/update/delete their own content.
-- conversations/conversation_members/messages: members can select conversations and messages only when
--   an exists() membership row matches auth.uid(); members can insert messages in their conversations.
-- comments/reactions: readable when parent content is readable; authenticated users insert when parent
--   permissions allow; authors and parent owners can delete comments.
-- notifications: users can select/update/delete only their own notifications.
-- blocks: blocker can manage their own block rows; policies should suppress blocked users from reads.
-- reports: authenticated users can insert reports; only moderators/service role can select/update them.

-- =============================================================================
-- Auth bootstrap (run after creating tables in a fresh Supabase project)
-- public.users.id must match auth.users.id
-- =============================================================================

alter table public.profiles
  add column if not exists school_id uuid references public.schools(id),
  add column if not exists school_name text,
  add column if not exists grade text,
  add column if not exists student_verified boolean not null default false,
  add column if not exists verification_method text
    check (verification_method is null or verification_method in ('school_email', 'code', 'demo')),
  add column if not exists ghost_mode boolean not null default false,
  add column if not exists school_only_boundary boolean not null default false,
  add column if not exists mood text,
  add column if not exists here_for text,
  add column if not exists hometown text,
  add column if not exists zodiac text,
  add column if not exists gender_label text,
  add column if not exists clubs text[] not null default '{}',
  add column if not exists interest_map jsonb not null default '{}'::jsonb,
  add column if not exists now_playing jsonb;

-- Link app users to Supabase Auth identities (fresh projects only).
-- If public.users already has non-auth UUIDs, migrate manually before applying.
do $$
begin
  if not exists (
    select 1
    from information_schema.table_constraints
    where table_schema = 'public'
      and table_name = 'users'
      and constraint_name = 'users_id_fkey'
  ) then
    begin
      alter table public.users
        add constraint users_id_fkey
        foreign key (id) references auth.users(id) on delete cascade;
    exception
      when others then
        raise notice 'Could not attach users.id to auth.users — migrate existing rows first.';
    end;
  end if;
end $$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uname text;
  dname text;
begin
  uname := coalesce(
    nullif(lower(new.raw_user_meta_data ->> 'username'), ''),
    split_part(new.email, '@', 1),
    'user_' || substr(new.id::text, 1, 8)
  );
  dname := coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(new.raw_user_meta_data ->> 'displayName', ''),
    uname
  );

  insert into public.users (id, email, username, created_at, updated_at, last_login_at, is_active, moderation_status)
  values (new.id, new.email, uname, now(), now(), now(), true, 'ok')
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();

  insert into public.profiles (
    user_id, username, display_name, show_age, online_status, last_active_at, member_since,
    profile_views, friend_count, interests, favorite_music, details, featured_friend_count,
    visibility, who_can_friend, who_can_message, who_can_comment, who_can_view_photos,
    show_online_status, onboarding_complete
  )
  values (
    new.id, uname, dname, false, 'online', now(), now(),
    0, 0, '{}', '{}', '{"hiddenFields":[]}'::jsonb, 8,
    'public', 'public', 'friends', 'friends', 'public',
    true, false
  )
  on conflict (user_id) do nothing;

  insert into public.profile_themes (
    profile_id, preset, background_color, background_repeat, background_position,
    primary_color, secondary_color, text_color, link_color, heading_font, body_font,
    border_style, card_transparency, layout, module_order, music_player_style,
    cursor_effect, stickers, display_mode
  )
  select
    p.id, 'classic-blue', '#FFF7F0', 'no-repeat', 'center top',
    '#FF7A18', '#7B61FF', '#222222', '#7B61FF',
    'Syne, ''Trebuchet MS'', sans-serif', 'Figtree, ''Segoe UI'', sans-serif',
    'solid', 0.96, 'classic',
    array['about','details','interests','music','photos','blog','friends','comments'],
    'compact', false, '{}', 'retro'
  from public.profiles p
  where p.user_id = new.id
  on conflict (profile_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Minimal RLS for auth-backed rows
alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_themes enable row level security;

drop policy if exists users_select_own on public.users;
create policy users_select_own on public.users
  for select using (auth.uid() = id);

drop policy if exists users_insert_own on public.users;
create policy users_insert_own on public.users
  for insert with check (auth.uid() = id);

drop policy if exists users_update_own on public.users;
create policy users_update_own on public.users
  for update using (auth.uid() = id);

drop policy if exists profiles_select_public_or_own on public.profiles;
create policy profiles_select_public_or_own on public.profiles
  for select using (
    visibility = 'public'
    or auth.uid() = user_id
  );

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert with check (auth.uid() = user_id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = user_id);

drop policy if exists themes_select_visible on public.profile_themes;
create policy themes_select_visible on public.profile_themes
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id
        and (p.visibility = 'public' or p.user_id = auth.uid())
    )
  );

drop policy if exists themes_insert_own on public.profile_themes;
create policy themes_insert_own on public.profile_themes
  for insert with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = auth.uid()
    )
  );

drop policy if exists themes_update_own on public.profile_themes;
create policy themes_update_own on public.profile_themes
  for update using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = auth.uid()
    )
  );

drop policy if exists themes_upsert_own on public.profile_themes;
create policy themes_upsert_own on public.profile_themes
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = auth.uid()
    )
  );

-- Social RLS: friendships, notifications, blocks, featured_friends
alter table public.friendships enable row level security;
alter table public.notifications enable row level security;
alter table public.blocks enable row level security;
alter table public.featured_friends enable row level security;

drop policy if exists friendships_select_participants on public.friendships;
create policy friendships_select_participants on public.friendships
  for select using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists friendships_insert_requester on public.friendships;
create policy friendships_insert_requester on public.friendships
  for insert with check (auth.uid() = requester_id);

drop policy if exists friendships_update_participants on public.friendships;
create policy friendships_update_participants on public.friendships
  for update using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists friendships_delete_participants on public.friendships;
create policy friendships_delete_participants on public.friendships
  for delete using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications
  for select using (auth.uid() = user_id);

drop policy if exists notifications_insert_authenticated on public.notifications;
create policy notifications_insert_authenticated on public.notifications
  for insert with check (auth.uid() is not null);

drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update using (auth.uid() = user_id);

drop policy if exists blocks_select_own on public.blocks;
create policy blocks_select_own on public.blocks
  for select using (auth.uid() = blocker_id);

drop policy if exists blocks_insert_own on public.blocks;
create policy blocks_insert_own on public.blocks
  for insert with check (auth.uid() = blocker_id);

drop policy if exists blocks_delete_own on public.blocks;
create policy blocks_delete_own on public.blocks
  for delete using (auth.uid() = blocker_id);

drop policy if exists featured_select_visible on public.featured_friends;
create policy featured_select_visible on public.featured_friends
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id
        and (p.visibility = 'public' or p.user_id = auth.uid())
    )
  );

drop policy if exists featured_manage_own on public.featured_friends;
create policy featured_manage_own on public.featured_friends
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = auth.uid()
    )
  );

-- Messaging RLS
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

drop policy if exists conversation_members_select_own on public.conversation_members;
create policy conversation_members_select_own on public.conversation_members
  for select using (
    auth.uid() = user_id
    or exists (
      select 1 from public.conversation_members mine
      where mine.conversation_id = conversation_members.conversation_id
        and mine.user_id = auth.uid()
    )
  );

drop policy if exists conversation_members_insert_self on public.conversation_members;
create policy conversation_members_insert_self on public.conversation_members
  for insert with check (auth.uid() is not null);

drop policy if exists conversation_members_update_own on public.conversation_members;
create policy conversation_members_update_own on public.conversation_members
  for update using (auth.uid() = user_id);

drop policy if exists conversations_select_member on public.conversations;
create policy conversations_select_member on public.conversations
  for select using (
    exists (
      select 1 from public.conversation_members m
      where m.conversation_id = conversations.id and m.user_id = auth.uid()
    )
  );

drop policy if exists conversations_insert_authenticated on public.conversations;
create policy conversations_insert_authenticated on public.conversations
  for insert with check (auth.uid() is not null);

drop policy if exists conversations_update_member on public.conversations;
create policy conversations_update_member on public.conversations
  for update using (
    exists (
      select 1 from public.conversation_members m
      where m.conversation_id = conversations.id and m.user_id = auth.uid()
    )
  );

drop policy if exists messages_select_member on public.messages;
create policy messages_select_member on public.messages
  for select using (
    exists (
      select 1 from public.conversation_members m
      where m.conversation_id = messages.conversation_id and m.user_id = auth.uid()
    )
  );

drop policy if exists messages_insert_member on public.messages;
create policy messages_insert_member on public.messages
  for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversation_members m
      where m.conversation_id = messages.conversation_id and m.user_id = auth.uid()
    )
  );

drop policy if exists messages_delete_own on public.messages;
create policy messages_delete_own on public.messages
  for delete using (auth.uid() = sender_id);
