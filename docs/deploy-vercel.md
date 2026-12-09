# SOLACE — Vercel Deployment & Post-Deploy Checklist

## 1. Pre-Deployment Verification
1. Confirm `vercel.json` exists in the project root with SPA routing and cache headers:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. Run `npm run build` (`tsc -b && vite build`) locally and confirm zero TypeScript or bundler errors.
3. Confirm `.env.local` is **not** committed to Git (`git status` should never list `.env.local`).
4. Confirm `SITE.hours` in `src/lib/siteConfig.ts` (`05:00` – `21:00`, `Asia/Manila`) and `SITE.location` (City of Mati, Davao Oriental) match `index.html` metadata.

---

## 2. Import & Deploy on Vercel
1. Push your `main` branch to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import your GitHub repository (`Micwho-dev/...`).
3. Keep Framework Preset as **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Under **Environment Variables**, add the exact two keys from `.env.local`:
   - `VITE_SUPABASE_URL` → your Supabase Project URL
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
- [ ] Visit `https://<your-app>.vercel.app/` while logged out — confirm Hero track chips, Philosophy accordion, scrollable Track photo cards, Studio 8 highlighted plan, Location map card (`Mon–Sun · 5:00 AM – 9:00 PM` + `Open now / Opens at 5:00 AM` Manila badge), Closing CTA band, `Micwho-dev` GitHub credit, and Light/Dark toggle work cleanly with zero errors.
- [ ] Expand `Muscle Building -> Goblet Squat` (`Male`/`Female` + `Women's execution`) and `Calisthenics -> Advanced -> L-Sit` — verify the 3D WebGL stage renders cleanly with zero console errors.
- [ ] Click `Reserve a class` while logged out — verify it redirects to `/login` / `/signup` first without opening the personalization modal prematurely.
- [ ] Hard-refresh `/login`, `/app/timetable`, `/admin`, and `/admin/checkin` directly to verify `vercel.json` SPA rewrites prevent 404 errors.
- [ ] Sign in as `member@solace.studio` — verify post-login training build onboarding (when incomplete), book a class, confirm optimistic `spots_left` decrement & cutoff notice, and confirm visiting `/admin` redirects back to `/app`.
- [ ] Sign in as `admin@solace.studio` — confirm routing goes to `/admin` (with `ADMIN CONSOLE` sidebar), verify `/admin/checkin` coach-availability & membership activation gates, test `/admin/settings` hours editing, and check browser DevTools Console for zero errors.
