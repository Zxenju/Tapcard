# TapCard

A customizable Digital Business Card, Link Hub, and QR/NFC Profile Generator built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, and **Supabase** (Auth, PostgreSQL, Storage).

## Quick Setup

1. **Run the database schema in Supabase:**
   Open your Supabase project's **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it. This creates:
   - `profiles`, `links`, and `scans` tables with RLS policies
   - `increment_link_click(uuid)` RPC for safe public click tracking
   - Public `avatars` storage bucket with owner upload policies

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
