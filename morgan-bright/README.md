# Morgan Bright

Portfolio case study: a multi-page **product website** for a fictional academic-software brand. The site explains how the platform works in classrooms, schools, and districts. Plans, demos, and pricing remain as one section of the site.

## What this demonstrates

- Product-first IA (home → features → about → FAQ), with sales pages kept intact
- Product UI mockup, workflow, and role-based classroom / school / district views
- McGraw Hill–style visual system (navy/red, Plus Jakarta Sans)
- Next.js App Router, TypeScript, Tailwind

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS

## Pages

- `/` — product homepage
- `/features` — diagnostics, modules, dashboards
- `/about` — mission and product story
- `/faq` — platform questions
- `/plans` — Classroom / School / District pricing + comparison
- `/demo` — demo and pricing request forms (portfolio demo mode)
- `/contact` — sales contact form
- `/privacy` — sample privacy policy
- `/terms` — sample terms of use

## Develop

From the `morgan-bright/` folder:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Forms POST to `/api/leads`. They validate, rate-limit, and show a success state. They do **not** notify a real sales team unless you optionally set `FORM_WEBHOOK_URL` or `RESEND_API_KEY`.

## Optional env

Copy `.env.example` only if you want a custom site URL or optional analytics. Nothing is required to run the demo.
