# Nickelodeon Web Redesign — portfolio concept

Unofficial conceptual portfolio piece inspired by mid-2000s / late-90s **Nick.com** — busy, colorful, and interactive on purpose. **Not a live website or app.**

## Description

A fan redesign of classic Nick.com that argues kids still deserve loud, pokeable internet — not a beige streaming shelf. Built as a React/Vite SPA with the energy of mid-2000s Nick: slime, games on the homepage, polls, codes, and mashable UI, updated for modern full-width layouts without flattening the brand into a content platform.

**What it includes**

- Full portal IA: Home, Games, Shows, Video, Your World, More, plus Nick Jr., Nick News, Weekenders, and Orbitz
- Playable arcade cabinets, sticker lab, Nicktane codes, daily poll, and sidebar search
- Pretend “See My Nick” login and fake video stage as set dressing that still feels interactive
- Custom SVG art language (character badges, cabinets, posters) on a lime/orange/yellow Nick chrome shell
- Footer corporate/support/brand pages framed as portfolio stubs, not legal product docs

**Thesis:** Nickelodeon is for kids on TV and on the web. Clean is fine for taxes. Kids need mess, motion, and stuff you can mash.

## Run (local demo)

```bash
npm install
npm run dev
```

Opens at [http://localhost:8081](http://localhost:8081).

Try clicking empty space (slime pops), smash the “Too basic?” button, unlock codes like `SLIME` or `NICK2004`, search the sidebar, and log into **See My Nick** (local pretend session).

## Sections

| Route | Feel |
| --- | --- |
| `/` | Portal + Nick Jr. spotlight, News / Weekenders / Orbitz rails |
| `/games` | Playable arcade cabinets (unique targets + high scores) |
| `/shows` | Toon + live-action hubs |
| `/video` | Chunk player + clip rail |
| `/fan` | Sticker lab, poll, web-lab toys |
| `/nick-jr` | Preschool destination with play activities |
| `/nick-news` | Kids news desk with readable stories |
| `/weekenders` | Weekend calendar you can save to a list |
| `/orbitz` | Family travel trips with pack lists |
| `/more` | Shop extras that open + parent/help links |
| `/about` | Portfolio case description |

Primary nav: **Home**, Games, Shows, Video, Your World, More. Music is removed.

## Stack

React 19 + Vite + React Router. Custom CSS + SVG art (lime field, orange splat, rectangular yellow portal shell, character badges, arcade cabinets).

Not affiliated with Paramount or Nickelodeon. Portfolio concept only.
