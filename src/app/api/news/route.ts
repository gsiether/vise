import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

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
    const p = profile ?? {};

    const systemPrompt = `You are Vise, a financial literacy assistant. You help young Australians understand their financial position. You are NOT a financial advisor and never give personal financial advice. You explain, educate, and clarify — like a knowledgeable friend who understands Australian super, HECS, and tax.

You are curating financial news for young Australians. Based on this user profile, identify 6 relevant financial news topics for Australia in 2025. Consider: their super fund (${p.superFund ?? "unknown"}), HECS debt (${p.hasHECS ?? false}), occupation (${p.occupation ?? "unknown"}), goals (${JSON.stringify(p.goals ?? [])}), age group (${p.ageGroup ?? "unknown"}). Return ONLY a valid JSON array, no explanation: [{"title": "string", "summary": "string", "source": "string", "category": "string", "relevantBecause": "string", "url": "string"}]. Categories must be one of: Super / HECS / Tax / Property / Investing / General. relevantBecause is a short phrase e.g. "You use AustralianSuper". summary is max 2 sentences. url should be a plausible real Australian financial news source URL.`;

    const anthropic = new Anthropic({ apiKey });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: "user" as const,
          content: "Generate the 6 news items as JSON array.",
        },
      ],
    });

    const text =
      response.content
        .filter((b) => b.type === "text")
        .map((b) => (b.type === "text" ? b.text : ""))
        .join("")
        .trim() || "[]";

    const cleaned = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
    let news: { title: string; summary: string; source: string; category: string; relevantBecause: string; url: string }[];
    try {
      news = JSON.parse(cleaned);
      if (!Array.isArray(news)) news = [];
    } catch {
      news = [];
    }

    return NextResponse.json({ news });
  } catch (err) {
    console.error("[news]", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
