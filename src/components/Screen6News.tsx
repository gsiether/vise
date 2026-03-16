"use client";

import { useState, useEffect, useCallback } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import { useApiCache, type NewsItem } from "@/context/ApiCacheContext";

const CATEGORY_COLORS: Record<string, string> = {
  Super: "bg-blue-100 text-blue-700",
  HECS: "bg-amber-100 text-amber-700",
  Tax: "bg-emerald-100 text-emerald-700",
  Property: "bg-violet-100 text-violet-700",
  Investing: "bg-teal-100 text-teal-700",
  General: "bg-slate-100 text-slate-700",
};

const FALLBACK_NEWS: NewsItem[] = [
  {
    title: "AustralianSuper Posts Strong FY25 Returns",
    summary:
      "AustralianSuper's balanced option returned 9.1% for FY2024-25, outperforming the median industry fund.",
    source: "The Australian",
    category: "Super",
    relevantBecause: "You use AustralianSuper",
    url: "https://www.theaustralian.com.au",
  },
  {
    title: "HECS Indexation Confirmed at 3.8% for June 2025",
    summary:
      "The ATO has confirmed HECS-HELP debt will be indexed at 3.8% on June 1, 2025, lower than last year's 7.1%.",
    source: "ATO",
    category: "HECS",
    relevantBecause: "You have HECS debt",
    url: "https://www.ato.gov.au",
  },
  {
    title: "RBA Holds Cash Rate at 4.10%",
    summary:
      "The Reserve Bank has kept the cash rate on hold, citing persistent inflation and a resilient labour market.",
    source: "RBA",
    category: "General",
    relevantBecause: "Affects your savings rate",
    url: "https://www.rba.gov.au",
  },
  {
    title: "First Home Guarantee Expanded to 50,000 Places",
    summary:
      "The federal government has expanded the First Home Guarantee scheme, allowing eligible buyers to purchase with just a 5% deposit.",
    source: "NHFIC",
    category: "Property",
    relevantBecause: "Buying a home is your goal",
    url: "https://www.nhfic.gov.au",
  },
  {
    title: "Super Contribution Caps Rise in FY2025-26",
    summary:
      "Concessional contribution caps will increase to $30,000 from July 1, 2025, giving Australians more room to grow their super tax-effectively.",
    source: "ATO",
    category: "Super",
    relevantBecause: "Maximising super contributions",
    url: "https://www.ato.gov.au",
  },
  {
    title: "Tax Return Season Opens July 1",
    summary:
      "The ATO has reminded Australians that tax returns for FY2024-25 can be lodged from July 1, with refunds typically processed within 2 weeks.",
    source: "ATO",
    category: "Tax",
    relevantBecause: "Your annual tax return",
    url: "https://www.ato.gov.au",
  },
];

export default function Screen6News() {
  const { profile } = useProfile();
  const { newsCache, refreshNews } = useApiCache();
  const [loading, setLoading] = useState(false);

  const news =
    newsCache && newsCache.length > 0 ? newsCache : FALLBACK_NEWS;

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      await refreshNews(profile);
    } finally {
      setLoading(false);
    }
  }, [profile, refreshNews]);

  useEffect(() => {
    if (newsCache === null) {
      loadNews();
    }
  }, [newsCache, loadNews]);

  const handleRefresh = () => {
    loadNews();
  };

  const forYou = news.slice(0, 3);
  const alsoThisWeek = news.slice(3, 6);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto min-h-0 animate-fade-in bg-[var(--surface)]">
      <header className="px-6 pt-8 pb-6 bg-white border-b border-[var(--border)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-[22px] font-bold text-[var(--dark-text)] tracking-tight">
              Your News
            </h1>
            <p className="text-[var(--muted)] text-[14px] mt-1">
              Relevant to you
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 rounded-lg text-[var(--muted)] hover:bg-slate-100 hover:text-[var(--dark-text)] disabled:opacity-50 transition-colors"
            aria-label="Refresh news"
            title="Refresh"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      <div className="flex-1 px-6 py-6 pb-28">
        {loading && newsCache === null ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-white border border-[var(--border)] p-4 animate-pulse"
              >
                <div className="h-4 w-16 bg-[var(--border)] rounded mb-3" />
                <div className="h-5 w-3/4 bg-[var(--border)] rounded mb-2" />
                <div className="h-4 w-full bg-[var(--border)] rounded mb-2" />
                <div className="h-4 w-2/3 bg-[var(--border)] rounded" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <section className="mb-7">
              <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
                For You
              </h2>
              <div className="space-y-4">
                {forYou.map((item) => (
                  <NewsCard key={item.title} item={item} />
                ))}
              </div>
            </section>
            <section>
              <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
                Also This Week
              </h2>
              <div className="space-y-4">
                {alsoThisWeek.map((item) => (
                  <NewsCard key={item.title} item={item} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const color = CATEGORY_COLORS[item.category] ?? "bg-slate-100 text-slate-700";
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-2xl bg-white border border-[var(--border)] p-4 shadow-sm hover:border-[var(--primary)]/30 transition-colors"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span
          className={`text-[11px] font-medium px-2 py-0.5 rounded ${color}`}
        >
          {item.category}
        </span>
        <span className="text-[11px] text-[var(--muted)] text-right flex-shrink-0">
          Relevant: {item.relevantBecause}
        </span>
      </div>
      <h3 className="font-semibold text-[var(--dark-text)] text-[15px] leading-snug line-clamp-2 mb-1">
        {item.title}
      </h3>
      <p className="text-[13px] text-[var(--muted)] line-clamp-2 mb-3">
        {item.summary}
      </p>
      <div className="flex items-center justify-end gap-1 text-[12px] text-[var(--primary)] font-medium">
        {item.source}
        <ExternalLink size={12} />
      </div>
    </a>
  );
}
