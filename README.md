MunafaAI — AI‑PSX Consultant (Frontend)
======================================

A Next.js (App Router) frontend that provides a clean PSX investing dashboard with shadcn/ui components:

- Advisor onboarding → mini‑portfolio suggestion
- DIY Mutual Fund creator with performance comparison
- Portfolio tracker with P/L and allocation donut
- AI Chatbot (Gemini) – optional, FE‑only demo via API route
- Market insights and daily brief
- Smart investment calculator (exact share quantities)

Getting Started
---------------

Prerequisites:
- Node.js 18+ and npm

Install dependencies:
```bash
npm install
```

Run the dev server:
```bash
npm run dev
# http://localhost:3000
```

Build and start production:
```bash
npm run build
npm start
```

Optional: Gemini (AI Chat)
-------------------------
The chatbot page (`/dashboard/chat`) uses a simple API route. Set your key to enable it:
```bash
export GOOGLE_GENAI_API_KEY="YOUR_KEY"
```
Or add it to your deployment secrets. The key is never hard‑coded.

Tech Stack
----------
- Next.js 15 (App Router)
- Tailwind CSS v4
- shadcn/ui primitives (Button, Card, Input, Badge, etc.)
- lucide-react icons

Scripts
-------
- `dev`: run the local dev server
- `build`: build for production
- `start`: start prod server
- `lint`: next lint

Project Structure
-----------------
```
app/
  page.tsx                 # Landing (simple card + features)
  loading.tsx              # Global shimmer loader
  dashboard/               # App routes rendered next to sidebar
    layout.tsx
    page.tsx               # Overview with KPIs & charts
    advisor/
    fund/
    portfolio/
    insights/
    calculator/
    notifications/
  (auth)/
    login/
    register/
components/
  ui/                      # shadcn-style primitives
  settings-form.tsx        # Settings page form
  breadcrumbs.tsx          # Breadcrumbs
  theme-toggle.tsx         # (unused; settings controls theme)
lib/
  utils.ts, storage.ts
public/
  hero.jpg, illustrations/
```

Styling & Theming
------------------
- Tailwind v4 with CSS variables for colors (light/dark). Dark mode can be toggled in `/dashboard/settings`.
- Select elements normalized in `app/globals.css` (no native gradient/arrow).

Image Domains
-------------
`next.config.ts` allows local assets and Unsplash. If you use other remote images, add their domains under `images.remotePatterns`.

Notes
-----
- All data is simulated deterministically on the client to avoid hydration issues.
- Portfolio/DIY Fund/Advisor inputs persist to `localStorage`.

License
-------
MIT

