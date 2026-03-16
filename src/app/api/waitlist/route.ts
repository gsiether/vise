/**
 * Waitlist signup API. POST JSON: { email: string }
 * Validates email, honeypot (reject if "website" field present), and prevents duplicates.
 * Saves to Airtable when env vars are set; otherwise logs only.
 *
 * .env.local:
 *   AIRTABLE_API_KEY  - Personal Access Token (starts with pat...)
 *   AIRTABLE_BASE_ID  - Base ID (starts with app...)
 *   AIRTABLE_TABLE_ID or AIRTABLE_TABLE_NAME - Table ID (tbl...) or name
 *   AIRTABLE_EMAIL_FIELD - Optional, default "Email"
 *   AIRTABLE_SOURCE_FIELD - Optional, set to "Vise Waitlist"
 */

import { NextRequest, NextResponse } from "next/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const seen = new Set<string>();

async function saveToAirtable(email: string): Promise<boolean> {
  const apiKey = process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableId = process.env.AIRTABLE_TABLE_ID || process.env.AIRTABLE_TABLE_NAME;
  const emailField = process.env.AIRTABLE_EMAIL_FIELD || "Email";

  if (!apiKey || !baseId || !tableId) return false;

  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: {
        [emailField]: email,
        ...(process.env.AIRTABLE_SOURCE_FIELD && {
          [process.env.AIRTABLE_SOURCE_FIELD]: "Vise Waitlist",
        }),
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("[waitlist] Airtable error", res.status, err);
    return false;
  }
  return true;
}

export async function POST(req: NextRequest) {
  let body: { email?: string; website?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON" },
      { status: 400 }
    );
  }

  if (body.website) {
    return NextResponse.json({ ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email) {
    return NextResponse.json(
      { message: "Email is required" },
      { status: 400 }
    );
  }
  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { message: "Invalid email address" },
      { status: 400 }
    );
  }

  const key = email.toLowerCase();
  if (seen.has(key)) {
    return NextResponse.json({ ok: true, alreadySignedUp: true });
  }
  seen.add(key);

  console.log("[waitlist]", email);

  const saved = await saveToAirtable(email);
  if (process.env.AIRTABLE_API_KEY && !saved) {
    return NextResponse.json(
      { message: "Signup failed. Try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
