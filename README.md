# Vise — Financial Literacy Demo

A mobile app demo (phone-shaped, 390×844px) for **Vise**, a financial literacy tool helping young Australians understand their financial position.

## Run locally

```bash
cd benchmark
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**If you get 500 errors:** Close all terminal windows, then run `start.bat` again. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

- **/** — Marketing landing page with waitlist signup
- **/demo** — Phone app demo (full flow: onboarding, dashboard, insights, chat, goals, news)
- **/demo/record** — Demo for recording: skips Welcome/Onboarding, starts on dashboard with sample data

## Waitlist

The landing page includes a waitlist form. To save signups to Airtable:

1. Create an Airtable base with a Waitlist table (Email column)
2. Add env vars: `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_ID` (or `AIRTABLE_TABLE_NAME`)
3. See `docs/WAITLIST_AIRTABLE_SETUP.md` for details

Without Airtable, signups are logged only (fine for local testing).

## Chat (Claude API)

The Chat screen connects to Anthropic's Claude API. Add your key:

1. Copy `.env.local.example` to `.env.local`
2. Set `ANTHROPIC_API_KEY=your_key_here`

Without the key, chat requests will fail with an error message.

## Screens

1. **Welcome** — Logo, tagline, CTA
2. **Onboarding** — 4 steps: income, HECS, super fund, goal
3. **Dashboard** — Stats grid + insights banner
4. **Insights** — 3 personalised insight cards
5. **Chat** — Ask Vise with Claude-powered responses

## Deploy to Netlify

Push to Git, connect the repo in [Netlify](https://app.netlify.com), add `ANTHROPIC_API_KEY` in Environment variables. See [docs/NETLIFY_DEPLOY.md](docs/NETLIFY_DEPLOY.md) for full instructions.

## Tech

- Next.js 15 (App Router)
- Tailwind CSS
- Inter font
- @anthropic-ai/sdk for chat
