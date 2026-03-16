"use client";

import { useState, useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import type { GoalItem, GoalRecommendation } from "@/context/ProfileContext";
import { calculateTakeHome } from "@/utils/tax";
import { getHecsAnnualRepayment } from "@/utils/hecs";
import { FALLBACK_RECOMMENDATIONS } from "@/lib/goals";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatInputAsCurrency(value: string): string {
  const num = value.replace(/\D/g, "");
  if (!num) return "";
  return parseInt(num, 10).toLocaleString("en-AU");
}

function parseCurrency(value: string): number {
  return parseInt(value.replace(/\D/g, ""), 10) || 0;
}

export default function ScreenGoalDetail({
  goalId,
  onBack,
}: {
  goalId: string;
  onBack: () => void;
}) {
  const { profile, updateGoal, deleteGoal } = useProfile();
  const goal = (profile.goalItems ?? []).find((g) => g.id === goalId);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateAmountStr, setUpdateAmountStr] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [recommendations, setRecommendations] = useState<
    GoalRecommendation[] | null
  >(null);

  const income = profile.income ?? profile.annualIncome ?? 72000;
  const hecsRepaymentAnnual =
    profile.hasHECS && profile.hecsAmount
      ? getHecsAnnualRepayment(income)
      : 0;
  const takeHomeAnnual = calculateTakeHome(income, hecsRepaymentAnnual);
  const monthlyTakeHome = Math.round(takeHomeAnnual / 12);
  const housingCost =
    profile.housingType === "renting" && profile.rentAmount
      ? profile.rentAmount
      : profile.housingType === "mortgage" && profile.mortgageRepayment
        ? profile.mortgageRepayment
        : 0;
  const analysedSpending = profile.spendingData?.totalOutgoings ?? 0;
  const monthlySurplus = monthlyTakeHome - housingCost - analysedSpending;

  useEffect(() => {
    if (goal?.recommendations) {
      setRecommendations(goal.recommendations);
    } else if (goal) {
      const fallback =
        FALLBACK_RECOMMENDATIONS[goal.type] ?? FALLBACK_RECOMMENDATIONS.custom;
      setRecommendations(fallback);
    }
  }, [goal]);

  if (!goal) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-[var(--muted)]">Goal not found</p>
        <button onClick={onBack} className="mt-4 text-[var(--primary)]">
          Go back
        </button>
      </div>
    );
  }

  const progress =
    goal.targetAmount > 0
      ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
      : 0;
  const projectedEnd = new Date();
  projectedEnd.setMonth(
    projectedEnd.getMonth() + Math.round(goal.projectedMonths)
  );
  const projectedMonthYear = projectedEnd.toLocaleDateString("en-AU", {
    month: "long",
    year: "numeric",
  });
  const isAchievable = goal.monthlyContribution <= monthlySurplus;
  const surplusPercent =
    monthlySurplus > 0
      ? Math.round((goal.monthlyContribution / monthlySurplus) * 100)
      : 0;

  const handleConfirmUpdate = () => {
    const amount = parseCurrency(updateAmountStr);
    if (amount >= 0) {
      updateGoal(goalId, { currentAmount: amount });
      setShowUpdateModal(false);
      setUpdateAmountStr("");
    }
  };

  const handleConfirmDelete = () => {
    deleteGoal(goalId);
    setShowDeleteConfirm(false);
    onBack();
  };

  const createdDate = new Date(goal.createdAt).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex-1 flex flex-col overflow-y-auto min-h-0 animate-fade-in bg-[var(--surface)]">
      <header className="px-6 pt-8 pb-4 bg-white border-b border-[var(--border)] shrink-0">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-lg hover:bg-[var(--surface)] text-[var(--muted)]"
            aria-label="Back"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-4xl">{goal.emoji}</span>
          <div>
            <h1 className="text-[24px] font-bold text-[var(--dark-text)]">
              {goal.name}
            </h1>
            <p className="text-[var(--muted)] text-[13px] mt-0.5">
              Created {createdDate}
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 px-6 py-6 pb-28">
        {/* Progress */}
        <section className="mb-8">
          <p
            className={`text-[32px] font-bold ${
              goal.currentAmount > 0 ? "text-emerald-600" : "text-[var(--primary)]"
            }`}
          >
            {formatCurrency(goal.currentAmount)}
          </p>
          <p className="text-[var(--muted)] text-[14px] mt-0.5">
            of {formatCurrency(goal.targetAmount)} goal
          </p>
          <div className="h-3 rounded-full bg-[var(--border)] overflow-hidden mt-3">
            <div
              className="h-full bg-[var(--primary)] rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[var(--muted)] text-[12px] mt-1.5">
            {Math.round(progress)}% there
          </p>
          <button
            onClick={() => {
              setUpdateAmountStr(goal.currentAmount.toLocaleString("en-AU"));
              setShowUpdateModal(true);
            }}
            className="mt-3 text-[13px] font-medium text-[var(--primary)] border border-[var(--primary)] rounded-lg px-3 py-1.5"
          >
            + Update progress
          </button>
        </section>

        {/* Your Path */}
        <section className="mb-8">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
            YOUR PATH
          </h2>
          <div className="flex gap-2 mb-4">
            <div className="flex-1 rounded-xl bg-white border border-[var(--border)] p-3 text-center">
              <span className="text-lg">💰</span>
              <p className="text-[13px] font-bold text-[var(--dark-text)] mt-0.5">
                {formatCurrency(goal.monthlyContribution)}/mo needed
              </p>
            </div>
            <div className="flex-1 rounded-xl bg-white border border-[var(--border)] p-3 text-center">
              <span className="text-lg">📅</span>
              <p className="text-[13px] font-bold text-[var(--dark-text)] mt-0.5">
                {Math.round(goal.projectedMonths)} months
              </p>
            </div>
            <div className="flex-1 rounded-xl bg-white border border-[var(--border)] p-3 text-center">
              <span className="text-lg">🎯</span>
              <p className="text-[13px] font-bold text-[var(--dark-text)] mt-0.5">
                {projectedMonthYear}
              </p>
            </div>
          </div>
          {goal.monthlyContribution > monthlySurplus ? (
            <div className="rounded-xl bg-amber-50 border border-amber-100 p-4">
              <p className="text-[14px] text-amber-800 font-medium">
                ⚠️ This goal needs {formatCurrency(goal.monthlyContribution)}/month
                but your estimated surplus is {formatCurrency(monthlySurplus)}/month.
                Consider adjusting your target date or amount.
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
              <p className="text-[14px] text-emerald-800 font-medium">
                ✅ Achievable. This takes {surplusPercent}% of your monthly
                surplus of {formatCurrency(monthlySurplus)}.
              </p>
            </div>
          )}
        </section>

        {/* Vise Recommends */}
        <section className="mb-8">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-1">
            VISE RECOMMENDS
          </h2>
          <p className="text-[13px] text-[var(--muted)] mb-4">
            Based on your profile and this goal
          </p>
          {recommendations ? (
            <div className="space-y-3">
              {recommendations.map((r, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[#EFF6FF] p-4 border border-blue-100/50"
                >
                  <div className="flex gap-3">
                    <span className="text-2xl flex-shrink-0">{r.emoji}</span>
                    <div>
                      <h3 className="font-bold text-[var(--dark-text)] text-[14px]">
                        {r.headline}
                      </h3>
                      <p className="text-[13px] text-[var(--muted)] mt-1 leading-relaxed">
                        {r.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[#EFF6FF] p-4 animate-pulse"
                >
                  <div className="h-4 w-3/4 bg-blue-200/50 rounded mb-2" />
                  <div className="h-3 w-full bg-blue-100/50 rounded" />
                  <div className="h-3 w-5/6 bg-blue-100/50 rounded mt-1" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Delete */}
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="text-[13px] text-[var(--muted)]"
        >
          Remove this goal
        </button>
      </div>

      {/* Update progress modal */}
      {showUpdateModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full max-w-[390px] bg-white rounded-t-2xl p-6 pb-10 animate-slide-up">
            <h3 className="text-[18px] font-bold text-[var(--dark-text)] mb-4">
              How much have you saved so far?
            </h3>
            <div className="relative mb-6">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                $
              </span>
              <input
                type="text"
                value={updateAmountStr}
                onChange={(e) =>
                  setUpdateAmountStr(formatInputAsCurrency(e.target.value))
                }
                placeholder="0"
                className="w-full py-4 pl-8 pr-4 rounded-xl border border-[var(--border)] text-[var(--dark-text)] text-lg"
                autoFocus
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowUpdateModal(false)}
                className="flex-1 py-3 rounded-xl border border-[var(--border)] text-[var(--muted)] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmUpdate}
                className="flex-1 py-3 rounded-xl bg-[var(--primary)] text-white font-semibold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full max-w-[390px] bg-white rounded-t-2xl p-6 pb-10 animate-slide-up">
            <h3 className="text-[18px] font-bold text-[var(--dark-text)] mb-2">
              Remove {goal.name}?
            </h3>
            <p className="text-[var(--muted)] text-[14px] mb-6">
              This can&apos;t be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 rounded-xl border border-[var(--border)] text-[var(--muted)] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-3 rounded-xl bg-rose-500 text-white font-semibold"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
