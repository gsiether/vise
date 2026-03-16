# Deploy Vise to Netlify

Deploy the marketing website, demo, and demo/record to Netlify.

## 1. Push to Git

Push your code to GitHub, GitLab, or Bitbucket. Netlify will connect to the repo.

## 2. Create Netlify Site

1. Go to [app.netlify.com](https://app.netlify.com)
2. Click **Add new site** → **Import an existing project**
3. Connect your Git provider and select the repository
4. **Base directory:** If the Next.js app is in a subfolder (e.g. `saving-saving/benchmark`), set it here. Leave blank if the repo root is the benchmark folder.
5. **Build command:** `npm run build` (default)
6. **Publish directory:** Leave blank — Netlify auto-detects Next.js

## 3. Environment Variables

In **Site settings** → **Environment variables**, add:

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | **Yes** | For Chat, Insights, News, goal recommendations. Get from [console.anthropic.com](https://console.anthropic.com/) |
| `AIRTABLE_API_KEY` | No | For waitlist signups (see WAITLIST_AIRTABLE_SETUP.md) |
| `AIRTABLE_BASE_ID` | No | Airtable base ID |
| `AIRTABLE_TABLE_ID` or `AIRTABLE_TABLE_NAME` | No | Airtable table for waitlist |

Without `ANTHROPIC_API_KEY`, Chat/Insights/News will return 500. The landing page and demo layout will work; only AI features will fail.

## 4. Deploy

Click **Deploy site**. Netlify will:

- Run `npm install` and `npm run build`
- Use the OpenNext adapter for Next.js 15
- Deploy API routes as serverless functions
- Serve static pages from the CDN

## 5. Routes After Deploy

- `/` — Marketing landing page
- `/demo` — Full demo (Welcome → Onboarding → Dashboard)
- `/demo/record` — Recording demo (direct to dashboard)

## Troubleshooting

- **Build fails:** Ensure Node 20+ (set in netlify.toml)
- **API 500:** Add `ANTHROPIC_API_KEY` in Netlify env vars
- **Wrong base dir:** If the app is in a subfolder, set **Base directory** in Build settings
