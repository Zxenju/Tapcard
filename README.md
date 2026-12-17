# TapCard

**A modern digital business card for the way you connect.**

TapCard brings your profile, links, contact details, and QR/NFC sharing together in one polished, mobile-friendly page. Share one URL and make it easy for people to connect with you.

## What you can do

- **Create a personal profile** with your business details, links, and custom colors.
- **Share anywhere** with a public card URL, QR code, or NFC tag.
- **Make saving easy** with a downloadable vCard.
- **Understand engagement** with scan-source and link-click analytics.
- **Manage your card** from a Supabase-powered dashboard.

## Built with

Next.js App Router · React · TypeScript · Tailwind CSS · Supabase

## Get started

### 1. Install dependencies

```bash
git clone https://github.com/Zxenju/Tapcard.git
cd Tapcard
npm ci
```

### 2. Configure Supabase

Create a Supabase project, then copy the environment template:

```powershell
Copy-Item .env.example .env.local
```

On macOS or Linux, use `cp .env.example .env.local`.

Add your project URL and **anon/public key** to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Never put a Supabase `service_role` key in this file or expose it in the browser.

### 3. Set up the database

In the Supabase Dashboard, open **SQL Editor**, run [`supabase/schema.sql`](./supabase/schema.sql), and confirm it completes successfully. The schema sets up the profile, link, and scan tables; row-level security policies; the click-tracking function; and the public `avatars` bucket.

### 4. Configure authentication URLs

In **Authentication → URL Configuration**, set:

- **Site URL:** `http://localhost:3000`
- **Redirect URL:** `http://localhost:3000/**`

For local-only testing, you can turn off **Confirm email** under **Authentication → Providers → Email** to allow immediate signup.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |

## App routes

| Route | Purpose |
| --- | --- |
| `/` | Product landing page |
| `/login` | Sign in or create an account |
| `/dashboard` | Create and edit your card |
| `/dashboard/analytics` | View scan and link activity |
| `/{slug}` | Public digital business card |
| `/api/vcard/{slug}` | Download contact details as a vCard |
