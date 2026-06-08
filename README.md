# Salão Masculino — Painel Administrativo

An administrative dashboard for a premium men's barbershop, built with TanStack Start and deployed on Netlify. The panel provides real-time visibility into daily appointments, revenue tracking, barber availability, and an AI-powered assistant for business queries.

## Features

- **Dashboard Overview** — Stats cards showing today's appointments, realized revenue, projected revenue, and occupancy rate with animated number counters
- **Appointments Table** — Full list of today's bookings with filterable status (All / Completed / In Progress / Scheduled), client names, services, assigned barber, and value
- **Barbers Panel** — Live status for each barber (available / occupied) with color-coded avatars
- **Revenue Tracking** — Daily goal progress bar and per-barber revenue breakdown
- **Popular Services** — Visual ranking of most-requested services
- **AI Assistant** — Slide-in chat panel powered by Claude/GPT/Gemini that understands the salon's schedule, services, and staff data

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [TanStack Start](https://tanstack.com/start) |
| Frontend | React 19, TanStack Router |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| AI | TanStack AI (Anthropic / OpenAI / Gemini / Ollama) |
| Deployment | Netlify |
| Language | TypeScript 5.7 (strict) |

## Running Locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up environment variables** — create a `.env` file with at least one AI provider key:

   ```env
   ANTHROPIC_API_KEY=...
   # or
   OPENAI_API_KEY=...
   # or
   GOOGLE_GENERATIVE_AI_API_KEY=...
   ```

3. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

## Deployment

The project deploys automatically to Netlify. The `netlify.toml` configures the build command (`vite build`), publish directory (`dist/client`), and dev server settings.
