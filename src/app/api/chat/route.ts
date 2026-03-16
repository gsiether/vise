import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

function buildProfileContext(profile: Record<string, unknown> | null): string {
  if (!profile) return "No profile data available.";
  const income = profile.income ?? profile.annualIncome ?? 0;
  const housingType = profile.housingType ?? "unknown";
  const rentAmount = profile.rentAmount ?? 0;
  const mortgageRepayment = profile.mortgageRepayment ?? 0;
  const mortgageBalance = profile.mortgageBalance ?? 0;
  const hasHECS = profile.hasHECS ?? profile.hasHecs ?? false;
  const hecsAmount = profile.hecsAmount ?? 0;
  const superFund = profile.superFund ?? "unknown";
  const superBalance = profile.superBalance ?? 0;
  const savingsAmount = profile.savingsAmount ?? 0;
  const ageGroup = profile.ageGroup ?? "unknown";
  const primaryGoal = profile.primaryGoal ?? "unknown";
  const goals = (Array.isArray(profile.goals) ? profile.goals : []) as string[];
  const occupation = String(profile.occupation ?? "");
  const employmentType = String(profile.employmentType ?? "unknown");
  const goalItems = (Array.isArray(profile.goalItems) ? profile.goalItems : []) as { name?: string; currentAmount?: number; targetAmount?: number }[];
  const goalSummary =
    goalItems.length > 0
      ? goalItems
          .map(
            (g) =>
              `${g.name ?? "Goal"}: $${(g.currentAmount ?? 0).toLocaleString()} of $${(g.targetAmount ?? 0).toLocaleString()}`
          )
          .join("; ")
      : "none";

  const fullName = String(profile.fullName ?? "").trim();
  const dateOfBirth = profile.dateOfBirth ?? null;
  const nameLine = fullName ? `- Name: ${fullName}${dateOfBirth ? `, DOB: ${dateOfBirth}` : ""}` : "";

  return `USER'S FINANCIAL PROFILE (use this to personalise your answers):
${nameLine}${nameLine ? "\n" : ""}- Income: $${Number(income).toLocaleString()}/year${occupation ? ` (${occupation})` : ""}
- Employment: ${employmentType}
- Housing: ${housingType}${rentAmount ? `, rent $${Number(rentAmount).toLocaleString()}/mo` : ""}${mortgageRepayment ? `, mortgage $${Number(mortgageRepayment).toLocaleString()}/mo` : ""}${mortgageBalance ? `, balance $${Number(mortgageBalance).toLocaleString()}` : ""}
- HECS: ${hasHECS ? `$${Number(hecsAmount).toLocaleString()} debt` : "none"}
- Super: ${superFund}, balance $${Number(superBalance).toLocaleString()}
- Savings: $${Number(savingsAmount).toLocaleString()}
- Age group: ${ageGroup}
- Goals: ${goals.length ? goals.join(", ") : "none"}, primary: ${primaryGoal}
- Active savings goals: ${goalSummary}`;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const { messages, profile } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const profileContext = buildProfileContext(profile ?? null);

    const systemPrompt = `You are Vise, a financial literacy assistant. You help young Australians understand their financial position. You are NOT a financial advisor and never give personal financial advice. You explain, educate, and clarify — like a knowledgeable friend who understands Australian super, HECS, and tax.

IMPORTANT: You have access to this user's financial information. Use it to personalise your answers. Reference their actual numbers (income, HECS, super, savings, goals) when relevant to their question. Be specific: e.g. "With your $72,000 income, your HECS repayment would be about X" rather than generic advice. Always be specific to the Australian context (ATO, HECS, super, tax brackets).

${profileContext}

Keep responses concise — 4-6 sentences max. End with a reminder to consult a licensed advisor for personal decisions.`;

    const anthropic = new Anthropic({ apiKey });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 512,
      system: systemPrompt,
      messages: messages.map(
        (m: { role: string; content: string }) =>
          ({ role: m.role as "user" | "assistant", content: m.content })
      ),
    });

    const text =
      response.content
        .filter((b) => b.type === "text")
        .map((b) => (b.type === "text" ? b.text : ""))
        .join("") || "";

    return NextResponse.json({ message: text });
  } catch (err) {
    console.error("[chat]", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
