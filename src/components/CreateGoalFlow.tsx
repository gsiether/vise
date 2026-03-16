"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, Check } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import type { GoalItem, GoalRecommendation } from "@/context/ProfileContext";
import {
  GOAL_TYPES,
  GOAL_DEFAULTS,
  PROFILE_GOAL_TO_TYPE,
  FALLBACK_RECOMMENDATIONS,
} from "@/lib/goals";

const CREATE_LOADING_MESSAGES = [
  "Reviewing your income...",
  "Calculating your monthly surplus...",
  "Vise is building your plan...",
  "Finding recommendations...",
];

function formatInputAsCurrency(value: string): string {
  const num = value.replace(/\D/g, "");
  if (!num) return "";
  return parseInt(num, 10).toLocaleString("en-AU");
}

function parseCurrency(value: string): number {
  return parseInt(value.replace(/\D/g, ""), 10) || 0;
}

export default function CreateGoalFlow({
  onComplete,
  onBack,
}: {
  onComplete: (goalId: string) => void;
  onBack: () => void;
}) {
  const { profile, addGoal } = useProfile();
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<string>("");
  const [goalName, setGoalName] = useState("");
  const [targetAmountStr, setTargetAmountStr] = useState("");
  const [targetDate, setTargetDate] = useState<string | null>(null);
  const [noFixedDate, setNoFixedDate] = useState(true);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [recommendations, setRecommendations] = useState<
    GoalRecommendation[] | null
  >(null);

  // Pre-select primaryGoal
  useEffect(() => {
    const mapped = PROFILE_GOAL_TO_TYPE[profile.primaryGoal];
    if (mapped) {
      setSelectedType(mapped);
      const def = GOAL_DEFAULTS[mapped];
      if (def) setGoalName(def.name);
    }
  }, [profile.primaryGoal]);

  // When type changes, update name and placeholder
  useEffect(() => {
    if (selectedType && step >= 2) {
      const def = GOAL_DEFAULTS[selectedType];
      if (def) setGoalName(def.name);
      if (selectedType === "pay-hecs" && profile.hecsAmount) {
        setTargetAmountStr(profile.hecsAmount.toLocaleString("en-AU"));
      }
    }
  }, [selectedType, step]);

  const targetAmount = parseCurrency(targetAmountStr);
  const gt = GOAL_TYPES.find((t) => t.id === selectedType);

  const canContinueStep2 =
    goalName.trim().length > 0 && targetAmount > 0;

  const runStep3 = async () => {
    const monthsUntilTarget = targetDate && !noFixedDate
      ? (() => {
          const target = new Date(targetDate);
          const now = new Date();
          return Math.max(
            1,
            (target.getFullYear() - now.getFullYear()) * 12 +
              target.getMonth() -
              now.getMonth()
          );
        })()
      : 12;

    const monthlyContribution =
      targetDate && !noFixedDate
        ? targetAmount / monthsUntilTarget
        : targetAmount / 12;
    const projectedMonths =
      monthlyContribution > 0 ? targetAmount / monthlyContribution : 12;

    // Fetch recommendations
    let recs: GoalRecommendation[] =
      FALLBACK_RECOMMENDATIONS[selectedType] ??
      FALLBACK_RECOMMENDATIONS.custom;
    try {
      const res = await fetch("/api/goal-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalType: selectedType,
          goalName: goalName.trim(),
          targetAmount,
          targetDate: targetDate && !noFixedDate ? targetDate : null,
          profile: {
            income: profile.income ?? profile.annualIncome,
            employmentType: profile.employmentType,
            housingType: profile.housingType,
            hecsAmount: profile.hecsAmount,
            hasHECS: profile.hasHECS,
            superFund: profile.superFund,
            superBalance: profile.superBalance,
            ageGroup: profile.ageGroup,
            primaryGoal: profile.primaryGoal,
          },
        }),
      });
      const data = await res.json();
      if (data.recommendations?.length > 0) {
        recs = data.recommendations;
      }
    } catch {
      // use fallback
    }
    setRecommendations(recs);

    const goal: GoalItem = {
      id: `goal-${Date.now()}`,
      type: selectedType,
      emoji: gt?.emoji ?? "🎯",
      name: goalName.trim(),
      targetAmount,
      currentAmount: 0,
      targetDate: targetDate && !noFixedDate ? targetDate : null,
      monthlyContribution,
      projectedMonths,
      recommendations: recs,
      createdAt: new Date().toISOString(),
    };
    addGoal(goal);
    onComplete(goal.id);
  };

  // Step 3 loading - 2.5s minimum, then run plan build
  useEffect(() => {
    if (step !== 3) return;
    const interval = setInterval(
      () => setLoadingMsgIdx((i) => (i + 1) % CREATE_LOADING_MESSAGES.length),
      600
    );
    const minDelay = new Promise<void>((r) => setTimeout(r, 2500));
    minDelay.then(() => runStep3());
    return () => clearInterval(interval);
  }, [step]);

  // Step 1
  if (step === 1) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden animate-fade-in bg-white">
        <header className="px-6 pt-8 pb-4 shrink-0">
          <h1 className="text-[22px] font-bold text-[var(--dark-text)]">
            What are you saving for?
          </h1>
        </header>
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="grid grid-cols-2 gap-3">
            {GOAL_TYPES.map((t) => {
              const isSelected = selectedType === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedType(t.id);
                    const def = GOAL_DEFAULTS[t.id];
                    if (def) setGoalName(def.name);
                    if (t.id === "pay-hecs" && profile.hecsAmount) {
                      setTargetAmountStr(
                        profile.hecsAmount.toLocaleString("en-AU")
                      );
                    } else {
                      setTargetAmountStr("");
                    }
                  }}
                  className={`flex flex-col items-center justify-center py-5 px-3 rounded-xl border-2 transition-all relative ${
                    isSelected
                      ? "border-[var(--primary)] bg-[var(--primary)]/10"
                      : "border-[var(--border)] hover:border-slate-300"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-2 right-2 text-[var(--primary)]">
                      <Check size={18} strokeWidth={3} />
                    </span>
                  )}
                  <span className="text-3xl mb-1">{t.emoji}</span>
                  <span
                    className={`text-[13px] font-bold text-center ${
                      isSelected ? "text-[var(--primary)]" : "text-[var(--dark-text)]"
                    }`}
                  >
                    {t.label}
                  </span>
                  <span className="text-[11px] text-[var(--muted)] mt-0.5 text-center">
                    {t.subtext}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <footer className="px-6 py-5 border-t border-[var(--border)] shrink-0">
          <button
            onClick={() => setStep(2)}
            disabled={!selectedType}
            className="w-full py-4 rounded-xl font-semibold text-[15px] text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Continue
          </button>
        </footer>
      </div>
    );
  }

  // Step 2
  if (step === 2) {
    const placeholder =
      GOAL_DEFAULTS[selectedType]?.placeholder ?? "e.g. 20,000";
    return (
      <div className="flex-1 flex flex-col overflow-hidden animate-fade-in bg-white">
        <header className="flex items-center gap-3 px-6 pt-8 pb-4 shrink-0">
          <button
            onClick={() => setStep(1)}
            className="p-2 -ml-2 rounded-lg hover:bg-[var(--surface)] text-[var(--muted)]"
            aria-label="Back"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
          <h1 className="text-[22px] font-bold text-[var(--dark-text)]">
            Set your target
          </h1>
        </header>
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="space-y-5">
            <div>
              <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
                Goal name
              </label>
              <input
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="e.g. Rainy Day Fund"
                className="w-full py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
                Target amount ($)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                  $
                </span>
                <input
                  type="text"
                  value={targetAmountStr}
                  onChange={(e) =>
                    setTargetAmountStr(formatInputAsCurrency(e.target.value))
                  }
                  placeholder={placeholder}
                  className="w-full py-3.5 pl-8 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                />
              </div>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
                When do you want to reach this?
              </label>
              <div className="flex gap-3 mb-3">
                <button
                  onClick={() => setNoFixedDate(true)}
                  className={`flex-1 py-3 rounded-xl text-[14px] font-medium border ${
                    noFixedDate
                      ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  No fixed date
                </button>
                <button
                  onClick={() => setNoFixedDate(false)}
                  className={`flex-1 py-3 rounded-xl text-[14px] font-medium border ${
                    !noFixedDate
                      ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  Set a date
                </button>
              </div>
              {!noFixedDate && (
                <input
                  type="date"
                  value={targetDate ?? ""}
                  onChange={(e) => setTargetDate(e.target.value || null)}
                  min={new Date().toISOString().slice(0, 10)}
                  className="w-full py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] focus:border-[var(--primary)] focus:outline-none"
                />
              )}
            </div>
          </div>
        </div>
        <footer className="px-6 py-5 border-t border-[var(--border)] shrink-0">
          <button
            onClick={() => setStep(3)}
            disabled={!canContinueStep2}
            className="w-full py-4 rounded-xl font-semibold text-[15px] text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Build my plan
          </button>
        </footer>
      </div>
    );
  }

  // Step 3 loading
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-10 animate-fade-in bg-white">
      <h1 className="text-2xl font-bold text-[var(--dark-text)] mb-8">
        Vise
      </h1>
      <div className="text-5xl mb-6">{gt?.emoji ?? "🎯"}</div>
      <div className="w-full max-w-[240px] h-1.5 bg-[var(--border)] rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-[var(--primary)] rounded-full transition-all duration-300"
          style={{ width: "100%" }}
        />
      </div>
      <p className="text-[var(--muted)] text-[14px] animate-pulse">
        {CREATE_LOADING_MESSAGES[loadingMsgIdx]}
      </p>
    </div>
  );
}
