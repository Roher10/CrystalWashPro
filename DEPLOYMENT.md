# Deployment guide

This monorepo contains two independent apps that deploy separately. Recommended setup:

- `crystalwashpro.com` → booking app
- `admin.crystalwashpro.com` → admin app

## Option A: Vercel (recommended)

Vercel auto-detects Vite and handles monorepos cleanly.

### Booking app
1. Push this repo to GitHub.
2. Go to vercel.com → New Project → Import your repo.
3. Set the **Root Directory** to `apps/booking`.
4. Vercel auto-detects Vite. Click Deploy.
5. Add a custom domain (e.g. `crystalwashpro.com`).

### Admin app
1. In Vercel, click "New Project" again with the same repo.
2. Set the **Root Directory** to `apps/admin`.
3. Under Environment Variables, add: `VITE_ADMIN_PASSWORD` = your chosen password.
4. Deploy and assign `admin.crystalwashpro.com`.

## Option B: Netlify

Same idea — create two sites pointing at the same repo, with different base directories. Netlify also auto-detects Vite.

## Option C: Single host with subdirectories

If you want both apps on one server (e.g. Cloudflare Pages, your own VPS), build both:

```bash
npm run build
```

Then serve `apps/booking/dist` at `/` and `apps/admin/dist` at `/admin/`. You'll need to adjust `vite.config.js` `base` settings if going this route.

## Required before going live

### 1. Replace icon placeholders
The `public/` folders in both apps need real PNG icons (192×192 and 512×512). Generate them at https://realfavicongenerator.net.

### 2. Replace the storage layer
Right now both apps share data through `localStorage` — which means **a customer's booking submitted on their phone won't actually appear in your admin console** because they're different devices with different localStorage. This is fine for development and testing on a single machine, but for production you need a real backend.

The cleanest swap is **Supabase** (free tier covers small businesses easily):

1. Create a Supabase project at supabase.com.
2. Create two tables: `bookings` and `clients`.
3. Replace `packages/shared/src/storage.js` with Supabase client calls.
4. Both apps automatically use the new backend — no other code changes needed.

I can write that migration when you're ready.

### 3. Replace the admin password gate
The current `AuthGate` in the admin app is a single client-side password. It's better than nothing, but the password ships in the JS bundle — not real security. Before going live with real customer data, swap it for:

- **Supabase Auth** (free, integrates with Supabase database) — easiest if you're already using Supabase.
- **Clerk** (free tier, excellent UX) — if you want pre-built sign-in flows.
- **Auth0** — more features, more complexity.

### 4. Add notifications
Right now nothing alerts your friend when a booking comes in. Options:

- **Email**: Resend or SendGrid (cheap, simple).
- **SMS**: Twilio (set up a serverless function that fires on new booking).
- **Both**: Trigger from a Supabase Edge Function or a Vercel Serverless Function.

### 5. Set up a custom domain + SSL
Both Vercel and Netlify handle this automatically once you add a custom domain. Make sure to set both:
- Apex (e.g. `crystalwashpro.com`)
- WWW redirect (`www.crystalwashpro.com` → apex)

## Local development

```bash
# Install everything
npm install

# Run booking app at http://localhost:5173
npm run dev:booking

# Run admin app at http://localhost:5174
npm run dev:admin

# Run both
npm run dev
```

Note: While running locally, both apps share the same `localStorage` only if they're served from the same origin. Since they run on different ports during dev, they have separate storage. For end-to-end testing, build and serve them through a single static server.
