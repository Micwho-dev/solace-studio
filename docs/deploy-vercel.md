# SOLACE — Vercel Deployment & Post-Deploy Checklist

## 1. Pre-Deployment Verification
1. Confirm `vercel.json` exists in the project root with SPA routing:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. Run `npm run build` locally and confirm zero TypeScript or bundler errors.
3. Confirm `.env.local` is **not** committed to Git (`git status` should never list `.env.local`).

---

## 2. Import & Deploy on Vercel
1. Push your `main` branch to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
3. Keep Framework Preset as **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Under **Environment Variables**, add the exact two keys from `.env.local`:
   - `VITE_SUPABASE_URL` → your Supabase Project URL (e.g., `https://fboqsuafnkfthuslxhsy.supabase.co`)
   - `VITE_SUPABASE_ANON_KEY` → your Supabase `anon` public key
   - *(Never add `service_role` anywhere in Vercel frontend env vars.)*
5. Click **Deploy** and note your live URL (e.g., `https://solace-studio.vercel.app`).

---

## 3. Configure Supabase Auth URLs
1. Open your Supabase Dashboard → **Authentication → URL Configuration**.
2. Set **Site URL** to your live Vercel URL:
   `https://<your-app>.vercel.app`
3. Under **Redirect URLs**, add:
   - `https://<your-app>.vercel.app/**`
   - `http://localhost:5173/**` (keep for local development)
4. Save changes.

---

## 4. Post-Deploy Smoke Test List
- [ ] Visit `https://<your-app>.vercel.app/` while logged out — confirm all 7 landing sections load, live timetable preview populates, and theme toggle persists across refresh with zero flash.
- [ ] Hard-refresh `/login` and `/app/timetable` directly to verify `vercel.json` SPA rewrites prevent 404 errors.
- [ ] Sign in as `member@solace.studio` — book a class, verify optimistic state & `spots_left` decrement, then cancel outside the 2-hour cutoff.
- [ ] Attempt to visit `/admin` as the member — verify redirect to `/app` with the staff-only toast.
- [ ] Sign in as `admin@solace.studio` — verify KPI cards load from `dashboard_summary`, create and delete a test class (verifying confirmation dialog), and check browser DevTools Console for zero errors.
