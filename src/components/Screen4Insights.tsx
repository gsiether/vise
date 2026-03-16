"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronDown, RefreshCw } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import { useApiCache } from "@/context/ApiCacheContext";
import type { InsightItem } from "@/app/api/insights/route";

const URGENCY_STYLES = {
  urgent: {
    dot: "bg-red-500",
    border: "border-l-red-500",
    bg: "bg-red-50",
    text: "text-red-600",
  },
  important: {
    dot: "bg-amber-500",
    border: "border-l-amber-500",
    bg: "bg-amber-50",
    text: "text-amber-600",
  },
  "good-to-know": {
    dot: "bg-blue-500",
    border: "border-l-blue-500",
    bg: "bg-blue-50",
    text: "text-blue-600",
  },
} as const;

const STATIC_INSIGHTS: InsightItem[] = [
  {
    id: "static-hecs",
    emoji: "📚",
    category: "HECS",
    urgency: "urgent",
    headline: "HECS indexation hits in June",
    subtext: "Your debt increases by CPI — act before June 1",
    detail:
      "HECS debts are indexed to inflation each June. Voluntary repayments before June 1 lock in savings. Check your ATO balance and repayment schedule.",
    personalised:
      "Consider whether voluntary repayments fit your goals — they're non-refundable.",
    action: "Check your ATO account →",
  },
  {
    id: "static-super-perf",
    emoji: "🏦",
    category: "Super",
    urgency: "important",
    headline: "Compare your super fund performance",
    subtext: "Fees and returns vary significantly between funds",
    detail:
      "Industry funds often have lower fees than retail funds. A 0.5% fee difference compounds to tens of thousands over decades. Compare using the ATO's YourSuper comparison tool.",
    personalised:
      "Even small fee differences add up over your working life.",
    action: "Compare super funds →",
  },
  {
    id: "static-tax-threshold",
    emoji: "📋",
    category: "Tax",
    urgency: "important",
    headline: "You're close to the next tax bracket",
    subtext: "Salary sacrifice or deductions could help",
    detail:
      "Earning near $80K puts you in the 32.5% bracket. Salary sacrificing to super or claiming legitimate deductions can reduce your taxable income.",
    personalised: "Run numbers with a tax professional for your situation.",
    action: "Learn about salary sacrifice →",
  },
  {
    id: "static-fhsss",
    emoji: "🏠",
    category: "Property",
    urgency: "good-to-know",
    headline: "First Home Super Saver Scheme",
    subtext: "Up to $15K/year to super for a deposit",
    detail:
      "If saving for a first home, you can contribute up to $15K/year (max $50K total) to super and withdraw for a deposit. Tax-advantaged way to save.",
    personalised: "Check eligibility on the ATO website.",
    action: "Learn about FHSSS →",
  },
  {
    id: "static-consolidate-super",
    emoji: "🔍",
    category: "Super",
    urgency: "important",
    headline: "Track super across multiple jobs",
    subtext: "Consolidating can save thousands in fees",
    detail:
      "Many young workers have multiple super accounts from different jobs. Each charges fees. Use myGov to find lost super and consolidate.",
    personalised: "Duplicate fees add up — one fund is usually better.",
    action: "Find lost super on myGov →",
  },
  {
    id: "static-emergency",
    emoji: "💰",
    category: "Savings",
    urgency: "important",
    headline: "Emergency fund: 3–6 months",
    subtext: "Aim for expenses coverage in accessible savings",
    detail:
      "An emergency fund covers job loss, health issues, or unexpected bills. Aim for 3–6 months of essential expenses in an accessible account.",
    personalised: "Start small — even 1 month's expenses helps.",
    action: "Set up a savings bucket →",
  },
  {
    id: "static-compound",
    emoji: "📈",
    category: "Super",
    urgency: "good-to-know",
    headline: "Compound interest starts early",
    subtext: "Extra contributions in your 20s pay off massively",
    detail:
      "Super compounds over decades. An extra $50/week in your 20s can mean hundreds of thousands more at retirement due to compound growth.",
    personalised: "Small regular contributions compound over time.",
    action: "Check voluntary contribution options →",
  },
  {
    id: "static-income-protection",
    emoji: "🛡️",
    category: "General",
    urgency: "good-to-know",
    headline: "Income protection in super",
    subtext: "Many funds include default cover",
    detail:
      "Many super funds include default income protection. It's often cheaper through super than standalone. Check your current cover.",
    personalised: "Review your fund's insurance options.",
    action: "Check your super insurance →",
  },
  {
    id: "static-tax-deadline",
    emoji: "📅",
    category: "Tax",
    urgency: "urgent",
    headline: "Tax return deadline: Oct 31",
    subtext: "Lodging yourself? Deadline is 31 October",
    detail:
      "If lodging yourself (not through an agent), the deadline is 31 October. Use the ATO's myDeductions app to track expenses during the year.",
    personalised: "Don't miss the deadline — late lodgement incurs penalties.",
    action: "Use myDeductions app →",
  },
];

export default function Screen4Insights({
  onChatTap,
}: {
  onChatTap?: () => void;
}) {
  const { profile } = useProfile();
  const { insightsCache, refreshInsights } = useApiCache();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const data = insightsCache;

  const loadInsights = useCallback(async (isRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      await refreshInsights(profile);
    } catch {
      setError("Could not load insights");
    } finally {
      setLoading(false);
    }
  }, [profile, refreshInsights]);

  useEffect(() => {
    if (insightsCache === null) {
      loadInsights();
    }
  }, [insightsCache, loadInsights]);

  const handleRefresh = () => {
    loadInsights(true);
  };

  const aiCategories = new Set((data?.insights ?? []).map((a) => a.category));
  const allInsights = [
    ...(data?.insights ?? []),
    ...STATIC_INSIGHTS.filter(
      (s) => !aiCategories.has(s.category)
    ),
  ];

  return (
    <div className="flex-1 flex flex-col overflow-y-auto min-h-0 animate-fade-in bg-[var(--surface)]">
      {/* Header */}
      <header className="px-6 pt-8 pb-4 shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-[26px] font-bold text-[var(--dark-text)] tracking-tight">
              Your Financial Plan
            </h1>
            <p className="text-[var(--muted)] text-[14px] mt-1">
              Personalised for you · Updated today
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 rounded-lg text-[var(--muted)] hover:bg-slate-100 hover:text-[var(--dark-text)] disabled:opacity-50 transition-colors"
            aria-label="Refresh insights"
            title="Refresh"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      <div className="flex-1 px-6 py-4 pb-28 min-h-0">
        {/* AI Verdict Card */}
        <div
          className={`rounded-xl p-5 mb-6 shrink-0 min-h-[100px] ${
            loading && !data ? "animate-shimmer" : ""
          }`}
          style={{
            backgroundColor: loading && !data ? "#1e293b" : "#0F172A",
          }}
        >
          {loading && !data ? (
            <div className="flex items-center justify-between h-full">
              <div className="flex-1">
                <div className="h-3 w-24 rounded bg-slate-600/60 mb-3" />
                <div className="h-4 w-full max-w-[240px] rounded bg-slate-500/60 mb-2" />
                <div className="h-3 w-32 rounded bg-slate-600/40" />
              </div>
              <span className="text-4xl opacity-60">📋</span>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">
                  YOUR SITUATION
                </p>
                <p className="text-white text-[17px] font-bold leading-tight">
                  {data?.verdict || (error && "Your plan is ready — explore your insights below.") || "Loading..."}
                </p>
                <p className="text-slate-400 text-[13px] mt-1">
                  Based on your income and profile
                </p>
              </div>
              <span className="text-4xl flex-shrink-0">
                {data?.verdictEmoji ?? "📋"}
              </span>
            </div>
          )}
        </div>

        {/* Insight cards */}
        <div className="space-y-3">
          {allInsights.map((insight) => {
            const styles = URGENCY_STYLES[insight.urgency];
            const isExpanded = expandedId === insight.id;
            return (
              <div
                key={insight.id}
                className={`rounded-xl overflow-hidden border border-[var(--border)] border-l-[3px] ${styles.border} bg-white shadow-sm transition-all duration-300 ${
                  isExpanded ? styles.bg : ""
                }`}
              >
                <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : insight.id)
                  }
                  className="w-full text-left flex items-center gap-3 p-4 min-h-[80px]"
                >
                  {/* Left: urgency dot + emoji */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${styles.dot}`}
                      aria-hidden
                    />
                    <span className="text-2xl">{insight.emoji}</span>
                  </div>
                  {/* Center: headline + subtext */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[var(--dark-text)] text-[15px] truncate">
                      {insight.headline}
                    </h3>
                    <p className="text-[var(--muted)] text-[13px] truncate mt-0.5">
                      {insight.subtext}
                    </p>
                  </div>
                  {/* Right: chevron */}
                  <ChevronDown
                    size={20}
                    className={`flex-shrink-0 text-[var(--muted)] transition-transform duration-300 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Expanded content */}
                <div
                  className={`overflow-hidden transition-all duration-300 ease-out ${
                    isExpanded ? "max-h-[500px]" : "max-h-0"
                  }`}
                >
                  <div className="px-4 pb-4 pt-0 pl-5">
                    <div className="pl-2 -mt-1">
                      <p className="text-[14px] text-[var(--dark-text)] leading-relaxed">
                        {insight.detail}
                      </p>
                      <p className="text-[14px] font-bold text-[var(--dark-text)] mt-3">
                        What this means for you:
                      </p>
                      <p className="text-[13px] text-[var(--muted)] mt-1 leading-relaxed">
                        {insight.personalised}
                      </p>
                      <div className="mt-3">
                        <span className="inline-block px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 text-[13px] font-medium">
                          {insight.action}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[12px] text-[var(--muted)] leading-relaxed pt-6 px-1">
          Vise provides financial education only, not personal financial
          advice. Always consult a licensed financial advisor for personal
          decisions.
        </p>
      </div>
    </div>
  );
}
