import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { GoalRecommendation } from "@/context/ProfileContext";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { recommendations: [] },
        { status: 200 }
      );
    }

    const { goalType, goalName, targetAmount, targetDate, profile } =
      await req.json();
    if (!goalType || !goalName || targetAmount == null) {
      return NextResponse.json(
        { recommendations: [] },
        { status: 200 }
      );
    }

    const income = profile?.income ?? profile?.annualIncome ?? 72000;
    const employmentType = profile?.employmentType ?? "fulltime";
    const housingType = profile?.housingType ?? "renting";
    const hecsAmount = profile?.hecsAmount ?? profile?.hasHECS ? 34200 : 0;
    const superFund = profile?.superFund ?? "AustralianSuper";
    const superBalance = profile?.superBalance ?? 12800;
    const ageGroup = profile?.ageGroup ?? "26-30";
    const primaryGoal = profile?.primaryGoal ?? "";

    const systemPrompt = `You are Vise, a financial literacy assistant. You help young Australians understand their financial position. You are NOT a financial advisor and never give personal financial advice. You explain, educate, and clarify — like a knowledgeable friend who understands Australian super, HECS, and tax.`;

    const userMessage = `Generate exactly 3 goal-specific recommendations for a user working toward a '${goalType}' goal of $${Number(targetAmount).toLocaleString()}. Their profile: income $${income.toLocaleString()}, employment ${employmentType}, housing ${housingType}, HECS $${hecsAmount > 0 ? hecsAmount.toLocaleString() : "none"}, super fund ${superFund}, super balance $${superBalance.toLocaleString()}, age group ${ageGroup}, primary goal ${primaryGoal}.

Return ONLY valid JSON, no explanation:
{ "recommendations": [{ "emoji": "string", "headline": "string", "detail": "string" }] }

Rules:
- headline: max 8 words, punchy and specific
- detail: exactly 2-3 sentences, Australian context, reference their actual numbers where possible
- emoji: relevant single emoji
- Educational only — do not give personal financial advice
- Be specific to the goal type and their profile, not generic`;

    const anthropic = new Anthropic({ apiKey });
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 800,
      system: systemPrompt,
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

    let data: { recommendations: GoalRecommendation[] };
    try {
      data = JSON.parse(cleaned);
      if (!Array.isArray(data.recommendations)) {
        data = { recommendations: [] };
      }
    } catch {
      data = { recommendations: [] };
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("[goal-recommendations]", err);
    return NextResponse.json({ recommendations: [] }, { status: 200 });
  }
}
