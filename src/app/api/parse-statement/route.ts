import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const SYSTEM_PROMPT = `You are Vise, a financial literacy assistant. You help young Australians understand their financial position. You are NOT a financial advisor and never give personal financial advice. You explain, educate, and clarify — like a knowledgeable friend who understands Australian super, HECS, and tax.

You are parsing a bank statement. Extract transactions and categorise spending into: Food & Dining, Transport, Shopping, Entertainment, Health, Subscriptions, Utilities, Other. Return only valid JSON in this exact format: { "categories": [{"name": "string", "amount": number, "emoji": "string"}], "totalOutgoings": number, "transactionCount": number }. Amounts in AUD. No explanation, just JSON.`;

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const { content } = await req.json();
    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Statement content (text) is required" },
        { status: 400 }
      );
    }

    const anthropic = new Anthropic({ apiKey });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user" as const,
          content: `Parse this bank statement and return the JSON:\n\n${content.slice(0, 50000)}`,
        },
      ],
    });

    const text =
      response.content
        .filter((b) => b.type === "text")
        .map((b) => (b.type === "text" ? b.text : ""))
        .join("")
        .trim() || "{}";

    const cleaned = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
    let data: { categories: { name: string; amount: number; emoji: string }[]; totalOutgoings: number; transactionCount: number };
    try {
      data = JSON.parse(cleaned);
    } catch {
      data = {
        categories: [
          { name: "Food & Dining", amount: 0, emoji: "🍔" },
          { name: "Transport", amount: 0, emoji: "🚗" },
          { name: "Other", amount: 0, emoji: "📦" },
        ],
        totalOutgoings: 0,
        transactionCount: 0,
      };
    }

    if (!Array.isArray(data.categories)) data.categories = [];
    if (typeof data.totalOutgoings !== "number") data.totalOutgoings = 0;
    if (typeof data.transactionCount !== "number") data.transactionCount = 0;

    return NextResponse.json(data);
  } catch (err) {
    console.error("[parse-statement]", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
