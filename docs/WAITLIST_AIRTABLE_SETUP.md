# Vise Waitlist + Airtable Setup

## Overview

The Vise landing page at `/` includes a waitlist signup form. When users submit their email, it's validated and saved to Airtable (when configured).

## Connect Airtable

### 1. Airtable base and table

1. Create a base (or use an existing one).
2. Create a table for waitlist signups (e.g. "Waitlist").
3. Add at least one column for the email, e.g. **Email** (Single line text).
4. Optional: add **Source** (e.g. "Vise Waitlist") or **Signed up at** columns.

### 2. Get IDs and token

- **Base ID:** Open your base → Help (?) → API documentation. The base ID is in the URL (starts with `app...`).
- **Table ID or name:** In the API docs, your table is listed. Use the table **name** (e.g. `Waitlist`) or the table **ID** (starts with `tbl...`).
- **Personal Access Token:** [Create a token](https://airtable.com/create/tokens) with:
  - Scope: `data.records:write`
  - Access: the base that contains your waitlist table.

### 3. Environment variables

Add to `.env.local`:

| Variable | Value | Required |
|----------|--------|----------|
| `AIRTABLE_API_KEY` | Your Personal Access Token (starts with `pat...`) | Yes |
| `AIRTABLE_BASE_ID` | Base ID (e.g. `appXXXXXXXXXXXXXX`) | Yes |
| `AIRTABLE_TABLE_ID` or `AIRTABLE_TABLE_NAME` | Table ID (`tbl...`) or table name (e.g. `Waitlist`) | Yes |
| `AIRTABLE_EMAIL_FIELD` | Name of the email column (default: `Email`) | No |
| `AIRTABLE_SOURCE_FIELD` | If you have a "Source" column, its name; we'll set it to "Vise Waitlist" | No |

### 4. Without Airtable

If Airtable env vars are not set, signups are logged to the console but not stored. This is fine for local testing.
