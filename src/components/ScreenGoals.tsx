"use client";

import { ChevronRight } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import type { GoalItem } from "@/context/ProfileContext";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  }).format(n);
}

const GOAL_TYPE_COLORS: Record<string, string> = {
  "rainy-day": "bg-blue-100",
  travel: "bg-violet-100",
  "home-deposit": "bg-green-100",
  "pay-hecs": "bg-amber-100",
  "pay-debt": "bg-red-100",
  investing: "bg-teal-100",
  custom: "bg-slate-100",
};

export default function ScreenGoals({
  onCreateGoal,
  onGoalTap,
}: {
  onCreateGoal: () => void;
  onGoalTap: (goalId: string) => void;
}) {
  const { profile } = useProfile();
  const goals = profile.goalItems ?? [];
  const totalMonthly = goals.reduce((s, g) => s + g.monthlyContribution, 0);

  const getOnTrackMessage = (g: GoalItem) => {
    if (g.projectedMonths <= 0) return "Adjust contributions to stay on track";
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + Math.round(g.projectedMonths));
    const monthYear = endDate.toLocaleDateString("en-AU", {
      month: "long",
      year: "numeric",
    });
    return `On track for ${monthYear}`;
  };

  const isOnTrack = (g: GoalItem) => {
    if (g.targetDate) {
      const target = new Date(g.targetDate);
      const now = new Date();
      const monthsUntil = Math.max(
        0,
        (target.getFullYear() - now.getFullYear()) * 12 +
          target.getMonth() -
          now.getMonth()
      );
      return g.projectedMonths <= monthsUntil * 1.1;
    }
    return true;
  };

  if (goals.length === 0) {
    return (
      <div className="flex-1 flex flex-col overflow-y-auto min-h-0 animate-fade-in bg-[var(--surface)]">
        <header className="px-6 pt-8 pb-4 shrink-0">
          <h1 className="text-[26px] font-bold text-[var(--dark-text)] tracking-tight">
            Your Goals
          </h1>
          <p className="text-[var(--muted)] text-[14px] mt-1">
            Set a goal, Vise builds your plan
          </p>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-8 pb-28">
          <div className="text-6xl mb-6">🎯</div>
          <h2 className="text-[20px] font-bold text-[var(--dark-text)] mb-2">
            No goals yet
          </h2>
          <p className="text-[var(--muted)] text-[14px] text-center mb-8">
            Tell Vise what you&apos;re saving for and it&apos;ll build you
            a personalised plan
          </p>
          <button
            onClick={onCreateGoal}
            className="w-full max-w-[280px] py-4 rounded-xl font-semibold text-[15px] text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] transition-colors"
          >
            Create your first goal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-y-auto min-h-0 animate-fade-in bg-[var(--surface)]">
      <header className="px-6 pt-8 pb-4 shrink-0">
        <h1 className="text-[26px] font-bold text-[var(--dark-text)] tracking-tight">
          Your Goals
        </h1>
        <p className="text-[var(--muted)] text-[14px] mt-1">
          You&apos;re saving toward {goals.length} goal
          {goals.length !== 1 ? "s" : ""}
        </p>
      </header>

      <div className="flex-1 px-6 py-4 pb-28 min-h-0">
        {/* Summary bar */}
        <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 mb-6">
          <p className="text-[15px] font-semibold text-[var(--dark-text)]">
            Combined monthly savings needed: {formatCurrency(totalMonthly)}
          </p>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            Across {goals.length} active goal{goals.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Goals list */}
        <div className="space-y-3 mb-6">
          {goals.map((g) => {
            const progress = g.targetAmount > 0
              ? Math.min(100, (g.currentAmount / g.targetAmount) * 100)
              : 0;
            const onTrack = isOnTrack(g);
            return (
              <button
                key={g.id}
                onClick={() => onGoalTap(g.id)}
                className="w-full rounded-xl bg-white border border-[var(--border)] p-4 text-left shadow-sm hover:border-[var(--primary)]/30 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0 ${
                      GOAL_TYPE_COLORS[g.type] ?? "bg-slate-100"
                    }`}
                  >
                    {g.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[var(--dark-text)] text-[15px]">
                      {g.name}
                    </h3>
                    <p className="text-[var(--muted)] text-[13px] mt-0.5">
                      {formatCurrency(g.currentAmount)} of{" "}
                      {formatCurrency(g.targetAmount)}
                    </p>
                    <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden mt-2">
                      <div
                        className="h-full bg-[var(--primary)] rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p
                      className={`text-[12px] mt-1.5 ${
                        onTrack ? "text-emerald-600" : "text-amber-600"
                      }`}
                    >
                      {getOnTrackMessage(g)}
                    </p>
                  </div>
                  <ChevronRight
                    size={18}
                    className="text-[var(--muted)] flex-shrink-0 mt-1"
                  />
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={onCreateGoal}
          className="w-full py-3.5 rounded-xl border-2 border-dashed border-[var(--border)] text-[var(--muted)] font-medium text-[14px] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] transition-colors"
        >
          + Add another goal
        </button>
      </div>
    </div>
  );
}
