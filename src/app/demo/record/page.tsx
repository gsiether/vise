"use client";

import { useState } from "react";
import PhoneFrame from "@/components/PhoneFrame";
import BottomNav from "@/components/BottomNav";
import Screen3Dashboard from "@/components/Screen3Dashboard";
import Screen4Insights from "@/components/Screen4Insights";
import Screen5Chat from "@/components/Screen5Chat";
import Screen6News from "@/components/Screen6News";
import ScreenGoals from "@/components/ScreenGoals";
import CreateGoalFlow from "@/components/CreateGoalFlow";
import ScreenGoalDetail from "@/components/ScreenGoalDetail";
import HECSScreen from "@/components/HECSScreen";
import { ProfileProvider, useProfile } from "@/context/ProfileContext";
import { ApiCacheProvider } from "@/context/ApiCacheContext";
import type { UserProfile } from "@/context/ProfileContext";

const DEMO_PROFILE: UserProfile = {
  fullName: "Alex Johnson",
  dateOfBirth: "1999-03-16",
  income: 72000,
  annualIncome: 72000,
  occupation: "Graduate Software Engineer",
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
  savingsAmount: 8400,
  ageGroup: "22-25",
  lifeStage: ["Recently graduated", "First job", "Saving for first home"],
  goals: ["hecs", "rainy", "home"],
  primaryGoal: "hecs",
  spendingData: {
    categories: [
      { name: "Food & Dining", amount: 420, emoji: "🍔" },
      { name: "Transport", amount: 180, emoji: "🚗" },
      { name: "Entertainment", amount: 95, emoji: "🎬" },
      { name: "Subscriptions", amount: 45, emoji: "📱" },
      { name: "Health", amount: 60, emoji: "💊" },
      { name: "Shopping", amount: 210, emoji: "🛍️" },
      { name: "Utilities", amount: 85, emoji: "💡" },
      { name: "Other", amount: 130, emoji: "📦" },
    ],
    totalOutgoings: 1225,
    transactionCount: 47,
  },
  goalItems: [
    {
      id: "goal-hecs",
      type: "pay-hecs",
      emoji: "📚",
      name: "Pay Off HECS",
      targetAmount: 34200,
      currentAmount: 4800,
      targetDate: null,
      monthlyContribution: 400,
      projectedMonths: 74,
      recommendations: [
        {
          emoji: "📅",
          headline: "Make a voluntary repayment before June 1",
          detail:
            "Your HECS debt is indexed to CPI every June 1st. Making a voluntary repayment before this date reduces the balance that gets indexed — even a small payment saves you money long term.",
        },
        {
          emoji: "💸",
          headline: "HECS vs investing — know the trade-off",
          detail:
            "With HECS indexed at ~3.8% and share markets historically returning 7-10%, many financial educators suggest investing surplus funds rather than aggressively paying down HECS. Understanding this trade-off is key.",
        },
        {
          emoji: "📊",
          headline: "Your repayments are already automatic",
          detail:
            "At $72,000 income you are above the $54,435 repayment threshold. The ATO automatically deducts repayments via payroll — you are already paying it down without doing anything extra.",
        },
      ],
      createdAt: "2026-03-01T00:00:00Z",
    },
    {
      id: "goal-rainy",
      type: "rainy-day",
      emoji: "☂️",
      name: "Rainy Day Fund",
      targetAmount: 10000,
      currentAmount: 3400,
      targetDate: null,
      monthlyContribution: 300,
      projectedMonths: 22,
      recommendations: [
        {
          emoji: "💡",
          headline: "Start with $1,000 as your first milestone",
          detail:
            "A $1,000 emergency buffer handles most unexpected expenses — car repairs, medical bills, vet visits. It is your first financial safety net and the most important first step.",
        },
        {
          emoji: "🏦",
          headline: "High-interest savings accounts matter",
          detail:
            "At 5% interest, $10,000 in a high-yield savings account earns $500 per year passively. Ubank, ING, and Macquarie currently offer competitive rates for Australians.",
        },
        {
          emoji: "📊",
          headline: "Automate your savings on payday",
          detail:
            "Automating a transfer to your savings account on payday removes the temptation to spend first. Most Australians who save consistently use automation, not willpower.",
        },
      ],
      createdAt: "2026-03-05T00:00:00Z",
    },
  ],
};

type Screen =
  | "dashboard"
  | "insights"
  | "goals"
  | "news"
  | "chat"
  | "hecs"
  | "createGoal"
  | "goalDetail";

function DemoRecordContent() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  const showBottomNav =
    screen === "dashboard" ||
    screen === "insights" ||
    screen === "goals" ||
    screen === "news" ||
    screen === "chat";
  const navActive =
    screen === "dashboard"
      ? "home"
      : screen === "insights"
        ? "insights"
        : screen === "goals"
          ? "goals"
          : screen === "news"
            ? "news"
            : "chat";

  const handleNav = (tab: "home" | "insights" | "goals" | "news" | "chat") => {
    if (tab === "home") setScreen("dashboard");
    else if (tab === "insights") setScreen("insights");
    else if (tab === "goals") setScreen("goals");
    else if (tab === "news") setScreen("news");
    else setScreen("chat");
  };

  return (
    <main className="w-full min-h-screen flex items-center justify-center p-4 bg-slate-100">
      <PhoneFrame>
        {screen === "dashboard" && (
          <>
            <Screen3Dashboard
              onInsightsTap={() => setScreen("insights")}
              onHecsTap={() => setScreen("hecs")}
            />
            {showBottomNav && (
              <BottomNav active={navActive} onNavigate={handleNav} />
            )}
          </>
        )}
        {screen === "hecs" && (
          <HECSScreenWrapper onBack={() => setScreen("dashboard")} />
        )}
        {screen === "insights" && (
          <>
            <Screen4Insights onChatTap={() => setScreen("chat")} />
            {showBottomNav && (
              <BottomNav active={navActive} onNavigate={handleNav} />
            )}
          </>
        )}
        {screen === "news" && (
          <>
            <Screen6News />
            {showBottomNav && (
              <BottomNav active={navActive} onNavigate={handleNav} />
            )}
          </>
        )}
        {screen === "chat" && (
          <>
            <Screen5Chat />
            {showBottomNav && (
              <BottomNav active={navActive} onNavigate={handleNav} />
            )}
          </>
        )}
        {screen === "goals" && (
          <>
            <ScreenGoals
              onCreateGoal={() => setScreen("createGoal")}
              onGoalTap={(id) => {
                setSelectedGoalId(id);
                setScreen("goalDetail");
              }}
            />
            {showBottomNav && (
              <BottomNav active={navActive} onNavigate={handleNav} />
            )}
          </>
        )}
        {screen === "createGoal" && (
          <CreateGoalFlow
            onBack={() => setScreen("goals")}
            onComplete={(goalId) => {
              setSelectedGoalId(goalId);
              setScreen("goalDetail");
            }}
          />
        )}
        {screen === "goalDetail" && selectedGoalId && (
          <ScreenGoalDetail
            goalId={selectedGoalId}
            onBack={() => {
              setSelectedGoalId(null);
              setScreen("goals");
            }}
          />
        )}
      </PhoneFrame>
    </main>
  );
}

function HECSScreenWrapper({ onBack }: { onBack: () => void }) {
  const { profile } = useProfile();
  const income = profile.income ?? profile.annualIncome ?? 72000;
  return (
    <HECSScreen
      onBack={onBack}
      hecsAmount={
        profile.hasHECS && profile.hecsAmount ? profile.hecsAmount : 0
      }
      annualIncome={income}
    />
  );
}

export default function DemoRecordPage() {
  return (
    <ProfileProvider initialProfile={DEMO_PROFILE}>
      <ApiCacheProvider>
        <DemoRecordContent />
      </ApiCacheProvider>
    </ProfileProvider>
  );
}
