"use client";

import { useState } from "react";
import PhoneFrame from "@/components/PhoneFrame";
import BottomNav from "@/components/BottomNav";
import Screen1Welcome from "@/components/Screen1Welcome";
import Screen2Onboarding from "@/components/Screen2Onboarding";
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

type Screen =
  | "welcome"
  | "onboarding"
  | "dashboard"
  | "insights"
  | "goals"
  | "news"
  | "chat"
  | "hecs"
  | "createGoal"
  | "goalDetail";

export default function DemoPage() {
  const [screen, setScreen] = useState<Screen>("welcome");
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
    <ProfileProvider>
      <ApiCacheProvider>
      <main className="w-full min-h-screen flex items-center justify-center p-4 bg-slate-100">
        <PhoneFrame>
          {screen === "welcome" && (
            <Screen1Welcome
              onGetStarted={() => setScreen("onboarding")}
              onTryDemo={() => setScreen("dashboard")}
            />
          )}
          {screen === "onboarding" && (
            <Screen2Onboarding onComplete={() => setScreen("dashboard")} />
          )}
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
      </ApiCacheProvider>
    </ProfileProvider>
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
