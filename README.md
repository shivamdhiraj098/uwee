Uwee — Hyper-Local UV Index & Tanning Response Webapp

A full-stack, mobile-friendly Next.js web application that combines real-time local UV & solar radiation data with a personalized, heuristic tanning-response estimator.

( it tells you what the uv index is in the location you are in and how much time it will take to get tanned or burned ) 

Live Demo:[https://uwee-navy.vercel.app](https://uwee-navy.vercel.app)

---

Features

- **Real-Time Local UV & Solar Data:** Uses browser geolocation and the [Open-Meteo API](https://open-meteo.com/) to fetch live UV index, clear-sky UV, cloud cover, sunrise/sunset, and direct/diffuse solar radiation.
- **Personalized Exposure Estimates:** Calculates wide heuristic minute ranges for both **Direct Sun** and **Outdoor Shade** based on the user's baseline skin tone, current tan level, and diffuse-to-direct radiation ratio (`src/utils/tanningModel.ts`).
- **Dynamic Day & Night ("Moonlight") UI:** Adapts the sky scene, sun visualization, and color palette to current UV intensity—and switches to a dedicated zero-UV nighttime card after sunset.
- **Instant Loading (SWR Caching):** Caches geolocation and environmental payloads in `localStorage` using a stale-while-revalidate pattern so repeat visits render immediately while refreshing in the background.
- **Persistent Auth & Onboarding:** Powered by Supabase Auth (`@supabase/ssr`) and PostgreSQL with Row-Level Security (RLS) so each user's skin profile is saved across sessions.
- **Scientific Guardrails:** Avoids false precision or "safe tanning" claims, accounts for diffuse UV in shade, and includes unit tests (`src/utils/tanningModel.test.ts`).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Actions, Proxy/Middleware)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Auth & Database:** Supabase Auth + PostgreSQL (with RLS & triggers)
- **Weather Data:** Open-Meteo API
- **Testing:** Jest + `ts-jest`
- **Deployment:** Vercel

---

## Project Structure

```text
src/
├── app/
│   ├── auth/actions.ts          # Auth server actions
│   ├── login/ & signup/         # Authentication pages & actions
│   ├── onboarding/              # Skin tone & tan baseline onboarding flow
│   └── page.tsx                 # Main authenticated dashboard
├── components/
│   ├── LocationDetector.tsx     # Geolocation + Permissions API + SWR cache
│   ├── UVDisplay.tsx            # Open-Meteo fetch + SWR cache
│   ├── UVScene.tsx              # Dynamic day/night sky & Moonlight card
│   ├── TanningEstimate.tsx      # Direct sun vs. outdoor shade cards
│   └── scene/                   # Sun, Clouds, and Environment visuals
└── utils/
    ├── supabase/                # SSR, browser, and middleware Supabase clients
    ├── tanningModel.ts          # Heuristic UV & tanning response engine
    ├── tanningModel.test.ts     # Unit tests for tanningModel
    ├── uv.ts & uvState.ts       # UV helpers & state types
supabase/
├── schema.sql                   # Database schema & RLS policies
└── migrations/                  # SQL migrations
```

---

## Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/<your-username>/uwee.git
   cd uwee
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.local.example .env.local
   ```
   Required variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. **Set up the Supabase database:**
   Run `supabase/schema.sql` in your Supabase SQL Editor to create the `profiles` table, RLS policies, and `handle_new_user` trigger.

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Run unit tests:**
   ```bash
   npx jest
   ```

---

## Scientific Disclaimer

The UV Index is erythemally weighted (measuring sunburn risk, not melanogenesis). This application provides an illustrative heuristic approximation and does **not** calculate exact melanin production, DNA damage, or a "safe tanning time." Tanning is a biological response to UV damage.
