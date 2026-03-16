"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type SpendingCategory = {
  name: string;
  amount: number;
  emoji: string;
};

export type SpendingData = {
  categories: SpendingCategory[];
  totalOutgoings: number;
  transactionCount: number;
};

export type GoalRecommendation = {
  emoji: string;
  headline: string;
  detail: string;
};

export type GoalItem = {
  id: string;
  type: string;
  emoji: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string | null;
  monthlyContribution: number;
  projectedMonths: number;
  recommendations: GoalRecommendation[] | null;
  createdAt: string;
};

export type UserProfile = {
  fullName: string;
  dateOfBirth: string | null;
  income: number;
  occupation: string;
  employmentType: string;
  housingType: string;
  rentAmount: number | null;
  mortgageRepayment: number | null;
  mortgageBalance: number | null;
  hasHECS: boolean;
  hecsAmount: number | null;
  superFund: string;
  superBalance: number;
  savingsAmount: number;
  ageGroup: string;
  lifeStage: string[];
  goals: string[];
  primaryGoal: string;
  spendingData: SpendingData | null;
  goalItems: GoalItem[];
  // Legacy aliases for backward compat
  annualIncome: number;
  hasHecs: boolean;
};

export const DEFAULT_PROFILE: UserProfile = {
  fullName: "",
  dateOfBirth: null,
  income: 72000,
  annualIncome: 72000,
  occupation: "",
  employmentType: "fulltime",
  housingType: "renting",
  rentAmount: 1800,
  mortgageRepayment: null,
  mortgageBalance: null,
  hasHECS: true,
  hasHecs: true,
  hecsAmount: 34200,
  superFund: "AustralianSuper",
  superBalance: 12800,
  savingsAmount: 5000,
  ageGroup: "26-30",
  lifeStage: [],
  goals: ["hecs"],
  primaryGoal: "hecs",
  spendingData: null,
  goalItems: [],
};

/** Pre-filled profile for demo mode — skip onboarding and see a populated app */
export const DEMO_PROFILE: UserProfile = {
  fullName: "Alex",
  dateOfBirth: "1996-05-15",
  income: 72000,
  annualIncome: 72000,
  occupation: "Software Developer",
  employmentType: "fulltime",
  housingType: "renting",
  rentAmount: 1800,
  mortgageRepayment: null,
  mortgageBalance: null,
  hasHECS: true,
  hasHecs: true,
  hecsAmount: 34200,
  superFund: "AustralianSuper",
  superBalance: 12800,
  savingsAmount: 5000,
  ageGroup: "26-30",
  lifeStage: ["First job", "Saving for first home"],
  goals: ["hecs", "home"],
  primaryGoal: "home",
  spendingData: {
    categories: [
      { name: "Groceries", amount: 450, emoji: "🛒" },
      { name: "Transport", amount: 180, emoji: "🚌" },
      { name: "Subscriptions", amount: 65, emoji: "📱" },
      { name: "Eating out", amount: 220, emoji: "🍽️" },
      { name: "Other", amount: 285, emoji: "📦" },
    ],
    totalOutgoings: 1200,
    transactionCount: 142,
  },
  goalItems: [
    {
      id: "demo-goal-1",
      type: "home-deposit",
      emoji: "🏠",
      name: "Home Deposit",
      targetAmount: 80000,
      currentAmount: 12500,
      targetDate: "2028-06-01",
      monthlyContribution: 950,
      projectedMonths: 72,
      recommendations: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: "demo-goal-2",
      type: "pay-hecs",
      emoji: "📚",
      name: "Pay off HECS",
      targetAmount: 34200,
      currentAmount: 0,
      targetDate: null,
      monthlyContribution: 0,
      projectedMonths: 120,
      recommendations: null,
      createdAt: new Date().toISOString(),
    },
  ],
};

const ProfileContext = createContext<{
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  addGoal: (goal: GoalItem) => void;
  updateGoal: (id: string, updates: Partial<GoalItem>) => void;
  deleteGoal: (id: string) => void;
} | null>(null);

export function ProfileProvider({
  children,
  initialProfile,
}: {
  children: ReactNode;
  initialProfile?: UserProfile;
}) {
  const [profile, setProfile] = useState<UserProfile>(
    initialProfile ?? DEFAULT_PROFILE
  );
  const updateProfile = useCallback((partial: Partial<UserProfile>) => {
    setProfile((p) => {
      const next = { ...p, ...partial };
      if (typeof partial.income === "number") next.annualIncome = partial.income;
      if (typeof partial.hasHECS === "boolean") next.hasHecs = partial.hasHECS;
      return next;
    });
  }, []);
  const addGoal = useCallback((goal: GoalItem) => {
    setProfile((p) => ({
      ...p,
      goalItems: [...(p.goalItems ?? []), goal],
    }));
  }, []);
  const updateGoal = useCallback((id: string, updates: Partial<GoalItem>) => {
    setProfile((p) => ({
      ...p,
      goalItems: (p.goalItems ?? []).map((g) =>
        g.id === id ? { ...g, ...updates } : g
      ),
    }));
  }, []);
  const deleteGoal = useCallback((id: string) => {
    setProfile((p) => ({
      ...p,
      goalItems: (p.goalItems ?? []).filter((g) => g.id !== id),
    }));
  }, []);
  return (
    <ProfileContext.Provider
      value={{
        profile,
        setProfile,
        updateProfile,
        addGoal,
        updateGoal,
        deleteGoal,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}
