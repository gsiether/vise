import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

type Urgency = "urgent" | "important" | "good-to-know";
type Category =
  | "HECS"
  | "Super"
  | "Tax"
  | "Savings"
  | "Property"
  | "General";

export type InsightItem = {
  id: string;
  emoji: string;
  category: Category;
  urgency: Urgency;
  headline: string;
  subtext: string;
  detail: string;
  personalised: string;
  action: string;
};

export type InsightsResponse = {
  verdict: string;
  verdictEmoji: string;
  insights: InsightItem[];
};

const SYSTEM_PROMPT = `You are Vise, a financial literacy assistant. You help young Australians understand their financial position. You are NOT a financial advisor and never give personal financial advice. You explain, educate, and clarify — like a knowledgeable friend who understands Australian super, HECS, and tax.

Return ONLY valid JSON, no other text. Use this exact structure:

{
  "verdict": "One punchy sentence advisor summary — their most urgent move (max 12 words)",
  "verdictEmoji": "single emoji based on primaryGoal: 📚 for hecs, 🏦 for super, 🏠 for property, 💰 for savings, else 📋",
  "insights": [
    {
      "id": "unique-id-1",
      "emoji": "relevant emoji",
      "category": "HECS|Super|Tax|Savings|Property|General",
      "urgency": "urgent|important|good-to-know",
      "headline": "Punchy headline max 8 words — be specific with numbers e.g. 'Your super fund may cost you $2,400/year'",
      "subtext": "One line context max 12 words",
      "detail": "2-3 sentences explaining the insight. No long paragraphs.",
      "personalised": "What this means for you: [1-2 sentences using their ACTUAL numbers from profile]",
      "action": "Short action chip label e.g. 'Check your ATO account →'"
    }
  ]
}

RULES:
- Generate exactly 3 insights.
- Use their real profile numbers (income, hecsAmount, superBalance, superFund, goals, primaryGoal, housingType, spendingData).
- Urgency: "urgent" = time sensitive, act soon; "important" = worth acting on; "good-to-know" = educational.
- Headlines: punchy and specific with numbers when possible. NOT "Consider reviewing super" — YES "Your super may cost you $2,400/year".
- personalised: MUST include actual numbers e.g. "At $34,200, your debt grows by ~$1,300 on June 1".
- Actions: short, actionable, end with →`;

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const { profile } = await req.json();
    if (!profile) {
      return NextResponse.json(
        { error: "Profile is required" },
        { status: 400 }
      );
    }

    const userMessage = `Generate the verdict and 3 personalised insights for this Australian user. Profile: ${JSON.stringify(profile)}`;

    const anthropic = new Anthropic({ apiKey });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1600,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user" as const, content: userMessage }],
    });

    const text =
      response.content
        .filter((b) => b.type === "text")
        .map((b) => (b.type === "text" ? b.text : ""))
        .join("")
        .trim() || "{}";

    const cleaned = text
      .replace(/```json?\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    let data: InsightsResponse;
    try {
      data = JSON.parse(cleaned);
      if (!data.verdict || !data.insights) {
        data = getFallbackResponse(profile);
      }
    } catch {
      data = getFallbackResponse(profile);
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("[insights]", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function getFallbackResponse(profile: Record<string, unknown>): InsightsResponse {
  const hecs = Number(profile.hecsAmount) || 0;
  const income = Number(profile.income ?? profile.annualIncome) || 72000;
  const superBal = Number(profile.superBalance) || 12800;
  const primaryGoal = String(profile.primaryGoal || "hecs").toLowerCase();

  const verdictEmoji =
    primaryGoal === "hecs"
      ? "📚"
      : primaryGoal === "super"
        ? "🏦"
        : primaryGoal === "property"
          ? "🏠"
          : primaryGoal === "savings"
            ? "💰"
            : "📋";

  const insights: InsightItem[] = [
    ...(hecs > 0
      ? [
          {
            id: "hecs-indexation",
            emoji: "📚",
            category: "HECS" as const,
            urgency: "urgent" as const,
            headline: `HECS indexation hits June 1 — ~$${Math.round(hecs * 0.038).toLocaleString()} increase`,
            subtext: "Based on your debt and CPI projection",
            detail:
              "HECS debts are indexed to inflation each June. Paying down before June 1 locks in savings. Voluntary repayments are non-refundable — only pay if it fits your goals.",
            personalised: `At $${hecs.toLocaleString()}, your debt grows by ~$${Math.round(hecs * 0.038).toLocaleString()} on June 1.`,
            action: "Check your ATO account →",
          },
        ]
      : [
          {
            id: "tax-threshold",
            emoji: "📋",
            category: "Tax" as const,
            urgency: "important" as const,
            headline: `You're near the $${Math.ceil(income / 1000) * 1000} tax bracket`,
            subtext: "Salary sacrifice could reduce marginal rate",
            detail:
              "Earning more puts you into higher brackets. Salary sacrificing to super or claiming legitimate deductions can help. Speak to a tax professional for your situation.",
            personalised: `At $${income.toLocaleString()}, you're paying 32.5% on income above $45,000.`,
            action: "Learn about salary sacrifice →",
          },
        ]),
    {
      id: "super-review",
      emoji: "🏦",
      category: "Super" as const,
      urgency: "important" as const,
      headline: `Super fund fees matter at $${superBal.toLocaleString()} balance`,
      subtext: "Compare performance and fees",
      detail:
        "Fund fees compound over decades. A 0.5% difference can cost tens of thousands by retirement. Check your fund's fees and performance vs benchmarks.",
      personalised: `At $${superBal.toLocaleString()}, even small fee differences add up.`,
      action: "Compare super funds →",
    },
    {
      id: "emergency-fund",
      emoji: "💰",
      category: "Savings" as const,
      urgency: "good-to-know" as const,
      headline: "Aim for 3–6 months expenses in savings",
      subtext: `With $${(income / 12).toLocaleString()}/month income`,
      detail:
        "An emergency fund gives you a buffer for job loss, health issues, or unexpected bills. Aim for 3–6 months of essential expenses in an accessible account.",
      personalised: `At ~$${(income / 12).toLocaleString()}/month income, $${Math.round((income * 4) / 12).toLocaleString()}–$${Math.round((income * 6) / 12).toLocaleString()} is a solid target.`,
      action: "Set up a savings bucket →",
    },
  ];

  return {
    verdict: "Explore your personalised insights below.",
    verdictEmoji,
    insights: insights.slice(0, 3),
  };
}
