# /demo/record — Complete Script Reference for Claude

A full reference for scripting, recording, or AI understanding of the `/demo/record` route in Vise.

---

## 1. Purpose & Audience

**URL:** `http://localhost:3000/demo/record`

**Purpose:** A recording-optimised demo that skips onboarding and opens directly on the dashboard with pre-filled sample data. Used for screenshots, product demos, and video scripts.

**Audience:** Young Australians learning about personal finance (HECS, super, tax, savings goals).

---

## 2. Layout & Visual Frame

- **Phone mockup:** 390×844px, rounded corners, "Demo Mode" badge top-right
- **Background:** Slate-100, app centred on screen
- **Nav:** 5-tab bottom nav (Home, Insights, Goals, News, Chat) on main screens

---

## 3. Demo Persona: Alex Johnson

| Field | Value |
|-------|-------|
| **Name** | Alex Johnson |
| **Date of birth** | 16 March 1999 |
| **Occupation** | Graduate Software Engineer |
| **Income** | $72,000/year |
| **Housing** | Renting $1,800/mo |
| **HECS debt** | $34,200 |
| **Super fund** | AustralianSuper |
| **Super balance** | $12,800 |
| **Savings** | $8,400 |
| **Age group** | 22-25 |
| **Life stage** | Recently graduated, First job, Saving for first home |
| **Goals** | HECS, rainy day fund, home |
| **Primary goal** | Pay off HECS |
| **Monthly spending** | $1,225 (8 categories) |

---

## 4. Screen-by-Screen Flow

### 4.1 Dashboard (default screen)

**Header:** "Good morning, Alex 👋"  
**Subtitle:** "Here's what matters for you as a Graduate Software Engineer"

**Overview (2×2 grid):**
- **Net Worth** — $12,600 (Super $12,800 + Savings $8,400 − HECS $34,200) — green if positive
- **HECS Debt** — $34,200 (tappable → HECS screen)
- **Super Balance** — $12,800 (AustralianSuper)
- **Tax Bracket** — ~19% effective

**Est. Monthly Surplus:** ~$1,400 (green, "After tax, housing & analysed spending")

**Last Month's Spending:** Top 3 categories with bars:
- Food & Dining $420
- Shopping $210
- Transport $180  
*(47 transactions analysed)*

**Key numbers:**
- Take-home (approx): ~$4,700/mo
- HECS repayment: ~$180/mo
- Employer super: 11%

**CTA:** "Vise found 9 insights for you" → navigates to Insights

---

### 4.2 Insights

**Header:** "Your Financial Plan" + refresh button

**AI Verdict card (dark):** Short summary of user’s situation (from `/api/insights`).

**Insight cards:** Expandable items ( urgency: urgent / important / good-to-know). Each has:
- Headline
- Subtext
- Expand for: detail, "What this means for you", action CTA

**Data:** First load fetches from API; cached for the session. Refresh button forces a new fetch.

**Disclaimer:** "Vise provides financial education only, not personal financial advice."

---

### 4.3 Goals

**Header:** "Your Goals" — "You're saving toward 2 goals"

**Summary:** "Combined monthly savings needed: $700"

**Goals (2 in demo):**

1. **Pay Off HECS** — $4,800 / $34,200, HECS emoji, "On track for [month year]"
2. **Rainy Day Fund** — $3,400 / $10,000, umbrella emoji, "On track for [month year]"

**CTA:** "+ Add another goal"

**Tapping a goal** → Goal detail screen

---

### 4.4 Goal Detail (Pay Off HECS)

**Header:** Back button, goal name

**Progress bar** and projected completion date.

**Recommendations (3):**
1. Make voluntary repayment before 1 June (indexation)
2. HECS vs investing — understand the trade-off
3. Repayments are automatic at $72k income

**Actions:** Update current amount, Delete goal

---

### 4.5 Goal Detail (Rainy Day Fund)

**Recommendations (3):**
1. $1,000 as first milestone
2. High-interest savings (Ubank, ING, Macquarie)
3. Automate savings on payday

---

### 4.6 News

**Header:** "Your News" — "Relevant to you" + refresh button

**Sections:** "For You" (3) and "Also This Week" (3).

**Data:** From `/api/news` (or fallback if API fails). Cached; refresh button refetches.

**Each article:** Category badge, title, summary, source, external link.

---

### 4.7 Chat

**Header:** "Ask Vise" — "Understand your finances — ask anything"

**Starter prompts:**
- How does HECS indexation work?
- What should I know about my super?
- How do tax brackets work in Australia?
- Am I on track with my savings goals?
- What's my estimated monthly surplus?

**Initial message:** "Hi! I'm Vise. Ask me anything about your finances — HECS, super, tax, savings goals, or how your numbers add up. I have your profile loaded and can personalise my answers."

**Behaviour:** Sends messages to `/api/chat` with full profile. Uses Claude API (ANTHROPIC_API_KEY in .env.local).

---

### 4.8 HECS screen (modal-like)

**Entry:** Tap HECS Debt on dashboard.

**Header:** Back, "HECS-HELP" — "Your debt overview"

**Content:**
- Debt amount: $34,200
- Indexation: CPI each year on 1 June
- Repayment status: above threshold, repayments automatic
- Annual/monthly repayment amounts
- Estimated payoff year

**Exit:** Back → Dashboard

---

### 4.9 Create Goal (optional)

**Entry:** "+ Add another goal" from Goals.

**Flow:** Type selection → Name & target → Date (optional) → "Building plan" → Goal created → Goal detail

**Exit:** Back → Goals

---

## 5. Navigation Map

```
Dashboard ─┬─ Tap "Insights" CTA ──► Insights
           ├─ Tap HECS card ───────► HECS screen ──► Back to Dashboard
           └─ Bottom nav ──────────► Insights | Goals | News | Chat

Insights ── Bottom nav ─────────────► Home | Goals | News | Chat

Goals ────┬─ Tap goal ─────────────► Goal Detail ──► Back to Goals
          └─ "+ Add another goal" ─► Create Goal ──► Goal Detail or Goals

News ───── Bottom nav ─────────────► Home | Insights | Goals | Chat

Chat ───── Bottom nav ─────────────► Home | Insights | Goals | News
```

---

## 6. API Dependencies

| Screen | API | Purpose |
|--------|-----|---------|
| Insights | POST `/api/insights` | AI-generated verdict and insights |
| News | POST `/api/news` | Curated news items |
| Chat | POST `/api/chat` | Claude chat responses |
| Create Goal | POST `/api/goal-recommendations` | AI goal recommendations |

**Env:** `ANTHROPIC_API_KEY` in `.env.local` for Chat, Insights, News.

---

## 7. Caching Behaviour

- **Insights & News:** Session-level cache via `ApiCacheContext`. First load fetches from API; later visits use cache until refresh.
- **Refresh:** Refresh icon in Insights and News headers forces a new API call.
- **Chat:** No cache; each message triggers a new request.
- **Goals & profile:** Stored in `ProfileContext`; no API call for demo data.

---

## 8. Suggested Script / Recording Order

1. **Dashboard** — Show greeting, overview stats, surplus, spending, Insights CTA.
2. **Insights** — AI verdict, expand 1–2 insight cards.
3. **HECS** — Tap HECS on dashboard → explain debt, repayments, indexation.
4. **Goals** — Goals list, tap Pay Off HECS → show recommendations.
5. **Goal Detail (Rainy Day)** — Back to Goals, tap Rainy Day Fund.
6. **News** — Tap News tab, show personalised articles.
7. **Chat** — Tap Chat, use starter prompt, show personalised answer.
8. **Create Goal (optional)** — Add another goal to show the flow.

---

## 9. Technical Notes

- **No Welcome/Onboarding:** `/demo/record` skips Welcome and Onboarding.
- **Direct URL:** Link or bookmark `/demo/record` for quick access.
- **Data:** `DEMO_PROFILE` is defined in `src/app/demo/record/page.tsx` and passed via `ProfileProvider initialProfile`.
- **Providers:** `ProfileProvider` → `ApiCacheProvider` → `DemoRecordContent`.
