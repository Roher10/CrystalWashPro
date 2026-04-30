# Crystal Wash Pro

A two-app system for a power washing business:

- **`apps/booking`** — Customer-facing PWA where clients book services. Mobile-first, installable to home screen.
- **`apps/admin`** — Owner/operator dashboard for managing bookings and clients. Password-gated.
- **`packages/shared`** — Shared storage layer and types used by both apps.

Both apps are built as **Progressive Web Apps (PWAs)** — they work as websites in any browser, and can be installed to a phone's home screen for a native-app feel.

## Quick start

```bash
# Install dependencies (uses npm workspaces)
npm install

# Run the booking app (port 5173)
npm run dev:booking

# Run the admin app (port 5174)
npm run dev:admin

# Run both at once
npm run dev
```

Visit `http://localhost:5173` for the booking flow and `http://localhost:5174` for the admin console.

## Project structure

```
crystal-wash-pro/
├── apps/
│   ├── booking/          # Customer booking PWA
│   │   ├── public/       # Static assets (manifest, service worker, icons)
│   │   ├── src/          # React source
│   │   └── vite.config.js
│   └── admin/            # Admin management PWA
│       ├── public/
│       ├── src/
│       └── vite.config.js
├── packages/
│   └── shared/           # Shared storage layer + types
│       └── src/
├── .github/workflows/    # CI/CD
└── package.json          # Root workspace config
```

## Data storage

The current implementation uses an abstract storage layer in `packages/shared/src/storage.js` with a localStorage-backed default. **For production, swap this for a real backend** — Supabase, Firebase, or your own API. Both apps import from the same module, so you only need to change it in one place.

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for production deployment instructions.

## Tech stack

- **React 18** with Vite
- **Tailwind CSS** for styling
- **lucide-react** for icons
- **vite-plugin-pwa** for service worker generation and PWA manifest handling
- **npm workspaces** for monorepo management

## License

Private — all rights reserved.
