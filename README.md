# Vibe

**Real Friends. Real Moments. Real You.**

Vibe is a social utility and time-capsule platform for **teenagers ages 13–17**. Inspired by personality-driven classic social pages, it focuses on authentic peer connection inside a verified student ecosystem — without algorithmic bloat or cross-demographic noise.

## Core philosophy

- School-connected moments over vanity metrics  
- Verified teen peers (closed-loop)  
- Customizable personal pages + real-time “vibes”  
- Safety and privacy designed for student well-being  

## Product architecture

| Pillar | What it does |
|--------|----------------|
| **Verified Student Onboarding** | School picker, grade, school email / invite code / demo verify |
| **The Loop** | Discovery feed filtered by **Now · School · Nearby · Following** |
| **Start a Vibe** | Share what you’re up to (skating, studying, lunch, gaming…) |
| **Live vibe rooms** | Who’s here, updates, I’m here / Invite |
| **Photo sets & memory strips** | Multi-photo stories with captions/mood |
| **Groups & Circles** | Clubs, teams, hangouts, interest hubs |
| **Events & Music** | School-adjacent events + trending playlists |
| **Personality profiles** | About me, bulletin board, featured friends, now playing, interests, themes |
| **Safety** | Ghost Mode, school-only boundary, block/report, teen age gate (13–17) |

## Stack

- Next.js App Router · React · TypeScript · Tailwind CSS  
- Lucide icons · Supabase-ready schema + mock-data fallback  

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

By default `NEXT_PUBLIC_USE_MOCK_DATA=true` keeps the app on the local Sarah demo (no Supabase required).

### Demo login (mock mode)

| Field | Value |
|-------|--------|
| Email | `sarah@example.com` |
| Password | `demo1234` |

Invite code during onboarding: `VIBE2026`

### Enable real Supabase auth

1. Create a Supabase project and copy URL + anon key into `.env.local`
2. Set `NEXT_PUBLIC_USE_MOCK_DATA=false`
3. In the Supabase SQL editor, run `supabase/schema.sql` (tables + auth trigger + RLS)
4. Restart `npm run dev`

When configured, signup/login/session/profile update use Supabase Auth. **Friends / notifications / blocks / featured friends / messages** use Supabase tables. Loop join, remind, I’m here, and newly started vibes persist in the local demo store. Groups, events RSVP, and uploads remain mock until those APIs are wired.

## Key routes

| Path | Purpose |
|------|---------|
| `/` | Public landing |
| `/signup`, `/login`, `/onboarding` | Auth + verified student setup |
| `/home` | Loop feed |
| `/vibe/new`, `/vibe/[id]` | Start / join a live vibe |
| `/groups`, `/groups/[id]` | Circles & clubs |
| `/events`, `/music` | Events & music discovery |
| `/profile/[username]`, `/profile/edit` | Personal page + theme editor |
| `/friends`, `/browse`, `/messages`, `/search`, `/notifications`, `/settings` | Social + safety |

## Folder structure

```
app/                 # Routes (Loop, vibes, groups, profile, …)
components/
  loop/              # Loop filters, vibe cards
  groups/            # Group cards
  layout/            # Header + VibeBottomNav (Home / Groups / + / Messages / Me)
  profile/           # Profile modules, bulletin, music, photos
lib/
  auth/              # AuthProvider (mock or Supabase)
  loop/              # Loop attendance + created vibes
  messages/          # Dual-mode inbox API
  mock/              # Seed data + vibe-social (schools, moments, groups)
  social/            # Dual-mode friends/notifications
  supabase/          # Browser/server clients, mappers, auth/social/messages APIs
  types.ts           # Domain models
middleware.ts        # Supabase session refresh (no-op in mock mode)
supabase/schema.sql  # Postgres tables, auth trigger, RLS starter policies
```

## Design notes

Official palette:

| Token | Hex | Use |
|-------|-----|-----|
| Primary Orange | `#FF7A18` | Brand, headers, Loop CTAs |
| Surface White | `#FFFFFF` | Cards / surfaces |
| Action Green | `#1E824C` | Add Friend / success actions |
| Secondary Purple | `#7B61FF` | Music, verified accents |
| Muted Neutral | `#6E6E6E` | Secondary text |
| Dark Charcoal | `#222222` | Primary text |

- Script “Vibe” wordmark  
- Profiles: light cards, collapsible modules, teen-safe fields only  

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
```
