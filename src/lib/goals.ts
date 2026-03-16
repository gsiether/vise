import type { GoalRecommendation } from "@/context/ProfileContext";

export const GOAL_TYPES = [
  {
    id: "rainy-day",
    emoji: "☂️",
    label: "Rainy day fund",
    subtext: "3–6 months of expenses",
    bgColor: "#DBEAFE",
  },
  {
    id: "travel",
    emoji: "✈️",
    label: "Travel fund",
    subtext: "Holidays and adventures",
    bgColor: "#EDE9FE",
  },
  {
    id: "home-deposit",
    emoji: "🏠",
    label: "Home deposit",
    subtext: "Buy your first home",
    bgColor: "#DCFCE7",
  },
  {
    id: "pay-hecs",
    emoji: "📚",
    label: "Pay off HECS",
    subtext: "Clear your student debt",
    bgColor: "#FEF3C7",
  },
  {
    id: "pay-debt",
    emoji: "🚗",
    label: "Pay off debt",
    subtext: "Car, credit card, personal loan",
    bgColor: "#FEE2E2",
  },
  {
    id: "investing",
    emoji: "📈",
    label: "Start investing",
    subtext: "Build long-term wealth",
    bgColor: "#CCFBF1",
  },
  {
    id: "custom",
    emoji: "🎯",
    label: "Custom goal",
    subtext: "Something else",
    bgColor: "#F1F5F9",
  },
] as const;

export const PROFILE_GOAL_TO_TYPE: Record<string, string> = {
  rainy: "rainy-day",
  travel: "travel",
  home: "home-deposit",
  hecs: "pay-hecs",
  debt: "pay-debt",
  invest: "investing",
  business: "custom",
  peace: "custom",
};

export const GOAL_DEFAULTS: Record<
  string,
  { name: string; placeholder: string }
> = {
  "rainy-day": { name: "Rainy Day Fund", placeholder: "e.g. 10,000" },
  travel: { name: "Europe Trip", placeholder: "e.g. 5,000" },
  "home-deposit": { name: "Home Deposit", placeholder: "e.g. 80,000" },
  "pay-hecs": { name: "Pay off HECS", placeholder: "e.g. 34,200" },
  "pay-debt": { name: "Pay off Debt", placeholder: "e.g. 15,000" },
  investing: { name: "Start Investing", placeholder: "e.g. 10,000" },
  custom: { name: "My Goal", placeholder: "e.g. 20,000" },
};

export const FALLBACK_RECOMMENDATIONS: Record<
  string,
  GoalRecommendation[]
> = {
  "home-deposit": [
    {
      emoji: "🏛️",
      headline: "First Home Guarantee could save you thousands",
      detail:
        "The First Home Guarantee lets eligible buyers purchase with just a 5% deposit without paying Lenders Mortgage Insurance. This can save $10,000–$30,000 depending on your property price.",
    },
    {
      emoji: "📚",
      headline: "Your HECS affects your borrowing power",
      detail:
        "Lenders factor your HECS repayments into your borrowing capacity assessment. Paying down HECS before applying for a mortgage can increase how much you can borrow.",
    },
    {
      emoji: "🏦",
      headline: "FHSS Scheme: save your deposit in super",
      detail:
        "The First Home Super Saver Scheme lets you save up to $50,000 inside your super for a home deposit, taxed at just 15% instead of your marginal rate.",
    },
  ],
  "rainy-day": [
    {
      emoji: "💡",
      headline: "Start with $1,000 as your first milestone",
      detail:
        "A $1,000 emergency buffer handles most unexpected expenses — car repairs, medical bills, vet visits. It's your first financial safety net and the most important first step.",
    },
    {
      emoji: "🏦",
      headline: "High-interest savings accounts matter",
      detail:
        "At 5% interest, $10,000 in a high-yield savings account earns $500/year passively. Ubank, ING, and Macquarie currently offer competitive rates for Australians.",
    },
    {
      emoji: "📊",
      headline: "Automate your savings on payday",
      detail:
        "Automating a transfer to your savings account on payday removes the temptation to spend first. Most Australians who save consistently use automation, not willpower.",
    },
  ],
  travel: [
    {
      emoji: "✈️",
      headline: "Travel credit cards can offset your costs",
      detail:
        "Australian travel cards from Amex or ANZ earn points on everyday spending. For a $5,000 trip, strategic card use could offset $500–$1,000 in flights or accommodation.",
    },
    {
      emoji: "💱",
      headline: "Exchange rates matter more than you think",
      detail:
        "A 2% difference in exchange rates on a $5,000 trip costs $100. Wise and Revolut offer near-market-rate conversions compared to traditional banks.",
    },
    {
      emoji: "🗓️",
      headline: "Book flights 6–8 weeks out for best prices",
      detail:
        "Research consistently shows 6–8 weeks before departure is the sweet spot for domestic Australian flights. International flights are cheaper 3–6 months out.",
    },
  ],
  "pay-hecs": [
    {
      emoji: "📅",
      headline: "Voluntary repayments before June 1 reduce indexation",
      detail:
        "Making a voluntary repayment before June 1 reduces the balance that gets indexed to CPI. Even a small payment before the indexation date saves you money.",
    },
    {
      emoji: "💸",
      headline: "There's no interest on HECS — only indexation",
      detail:
        "Unlike a personal loan, HECS doesn't charge interest. It only grows with CPI inflation each June 1. This means it's rarely the highest-priority debt to pay down aggressively.",
    },
    {
      emoji: "🎯",
      headline: "Weigh HECS payoff against investing",
      detail:
        "With HECS indexed at ~3-4% and share markets historically returning 7-10%, many financial educators suggest investing surplus funds rather than aggressively repaying HECS.",
    },
  ],
  "pay-debt": [
    {
      emoji: "💰",
      headline: "Automate contributions on payday",
      detail:
        "Set up an automatic transfer on payday so you save before you can spend. This single habit is the most reliable way to reach a savings goal.",
    },
    {
      emoji: "📈",
      headline: "Small increases compound over time",
      detail:
        "Increasing your monthly contribution by just $50 can shorten your timeline by months. Vise will recalculate your projected date as you go.",
    },
    {
      emoji: "🧾",
      headline: "Track progress monthly",
      detail:
        "Checking in on your goal monthly keeps you accountable. Update your progress in Vise each time your balance changes.",
    },
  ],
  investing: [
    {
      emoji: "💰",
      headline: "Automate contributions on payday",
      detail:
        "Set up an automatic transfer on payday so you save before you can spend. This single habit is the most reliable way to reach a savings goal.",
    },
    {
      emoji: "📈",
      headline: "Small increases compound over time",
      detail:
        "Increasing your monthly contribution by just $50 can shorten your timeline by months. Vise will recalculate your projected date as you go.",
    },
    {
      emoji: "🧾",
      headline: "Track progress monthly",
      detail:
        "Checking in on your goal monthly keeps you accountable. Update your progress in Vise each time your balance changes.",
    },
  ],
  custom: [
    {
      emoji: "💰",
      headline: "Automate contributions on payday",
      detail:
        "Set up an automatic transfer on payday so you save before you can spend. This single habit is the most reliable way to reach a savings goal.",
    },
    {
      emoji: "📈",
      headline: "Small increases compound over time",
      detail:
        "Increasing your monthly contribution by just $50 can shorten your timeline by months. Vise will recalculate your projected date as you go.",
    },
    {
      emoji: "🧾",
      headline: "Track progress monthly",
      detail:
        "Checking in on your goal monthly keeps you accountable. Update your progress in Vise each time your balance changes.",
    },
  ],
};
