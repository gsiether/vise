"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import type { InsightItem } from "@/app/api/insights/route";
import type { UserProfile } from "@/context/ProfileContext";

export type NewsItem = {
  title: string;
  summary: string;
  source: string;
  category: string;
  relevantBecause: string;
  url: string;
};

export type InsightsCache = {
  verdict: string;
  verdictEmoji: string;
  insights: InsightItem[];
} | null;

type ApiCacheContextType = {
  insightsCache: InsightsCache;
  newsCache: NewsItem[] | null;
  setInsightsCache: (data: InsightsCache) => void;
  setNewsCache: (data: NewsItem[] | null) => void;
  refreshInsights: (profile: UserProfile) => Promise<void>;
  refreshNews: (profile: UserProfile) => Promise<void>;
};

const ApiCacheContext = createContext<ApiCacheContextType | null>(null);

export function ApiCacheProvider({ children }: { children: ReactNode }) {
  const [insightsCache, setInsightsCache] = useState<InsightsCache>(null);
  const [newsCache, setNewsCache] = useState<NewsItem[] | null>(null);

  const refreshInsights = useCallback(async (profile: UserProfile) => {
    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            income: profile.income ?? profile.annualIncome,
            occupation: profile.occupation,
            employmentType: profile.employmentType,
            housingType: profile.housingType,
            rentAmount: profile.rentAmount,
            mortgageRepayment: profile.mortgageRepayment,
            mortgageBalance: profile.mortgageBalance,
            hasHECS: profile.hasHECS ?? profile.hasHecs,
            hecsAmount: profile.hecsAmount,
            superFund: profile.superFund,
            superBalance: profile.superBalance,
            savingsAmount: profile.savingsAmount,
            ageGroup: profile.ageGroup,
            lifeStage: profile.lifeStage,
            goals: profile.goals,
            primaryGoal: profile.primaryGoal,
            spendingData: profile.spendingData,
          },
        }),
      });
      const resp = await res.json();
      const fallback = {
        verdict: "Your plan is ready — explore your insights below.",
        verdictEmoji: "📋",
        insights: [] as InsightItem[],
      };
      if (resp.error) {
        setInsightsCache(fallback);
        return;
      }
      setInsightsCache({
        verdict: resp.verdict || fallback.verdict,
        verdictEmoji: resp.verdictEmoji || fallback.verdictEmoji,
        insights: resp.insights || [],
      });
    } catch {
      setInsightsCache({
        verdict: "Your plan is ready — explore your insights below.",
        verdictEmoji: "📋",
        insights: [],
      });
    }
  }, []);

  const refreshNews = useCallback(async (profile: UserProfile) => {
    try {
      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            occupation: profile.occupation,
            superFund: profile.superFund,
            hasHECS: profile.hasHECS,
            goals: profile.goals,
            ageGroup: profile.ageGroup,
          },
        }),
      });
      const data = await res.json();
      if (data.news && Array.isArray(data.news) && data.news.length > 0) {
        setNewsCache(data.news);
      } else {
        setNewsCache([]); // Component will use FALLBACK_NEWS when empty
      }
    } catch {
      setNewsCache([]);
    }
  }, []);

  return (
    <ApiCacheContext.Provider
      value={{
        insightsCache,
        newsCache,
        setInsightsCache,
        setNewsCache,
        refreshInsights,
        refreshNews,
      }}
    >
      {children}
    </ApiCacheContext.Provider>
  );
}

export function useApiCache() {
  const ctx = useContext(ApiCacheContext);
  if (!ctx) throw new Error("useApiCache must be used within ApiCacheProvider");
  return ctx;
}
