"use client";

import {
  Wallet,
  GraduationCap,
  Building2,
  Percent,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import {
  getHecsMonthlyRepayment,
  getHecsAnnualRepayment,
} from "@/utils/hecs";
import {
  calculateTakeHome,
  calculateTotalTax,
} from "@/utils/tax";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function Screen3Dashboard({
  onInsightsTap,
  onHecsTap,
}: {
  onInsightsTap: () => void;
  onHecsTap: () => void;
}) {
  const { profile } = useProfile();

  const income = profile.income ?? profile.annualIncome ?? 72000;
  const hecsRepaymentAnnual =
    profile.hasHECS && profile.hecsAmount
      ? getHecsAnnualRepayment(income)
      : 0;
  const hecsMonthly =
    profile.hasHECS && profile.hecsAmount
      ? getHecsMonthlyRepayment(income)
      : 0;
  const takeHomeAnnual = calculateTakeHome(income, hecsRepaymentAnnual);
  const monthlyTakeHome = Math.round(takeHomeAnnual / 12);

  const housingCost =
    profile.housingType === "renting" && profile.rentAmount
      ? profile.rentAmount
      : profile.housingType === "mortgage" && profile.mortgageRepayment
        ? profile.mortgageRepayment
        : 0;

  const analysedSpending =
    profile.spendingData?.totalOutgoings ?? 0;

  const monthlySurplus = monthlyTakeHome - housingCost - analysedSpending;

  const assets =
    (profile.superBalance ?? 0) + (profile.savingsAmount ?? 0);
  const liabilities =
    (profile.hasHECS && profile.hecsAmount ? profile.hecsAmount : 0) +
    (profile.housingType === "mortgage" && profile.mortgageBalance
      ? profile.mortgageBalance
      : 0);
  const netWorth = assets - liabilities;

  const parts: string[] = [];
  if (profile.superBalance != null) parts.push(`Super ${formatCurrency(profile.superBalance)}`);
  if (profile.savingsAmount != null) parts.push(`Savings ${formatCurrency(profile.savingsAmount)}`);
  if (profile.hasHECS && profile.hecsAmount) parts.push(`− HECS ${formatCurrency(profile.hecsAmount)}`);
  if (profile.housingType === "mortgage" && profile.mortgageBalance)
    parts.push(`− Mortgage ${formatCurrency(profile.mortgageBalance)}`);
  const netWorthBreakdown = parts.join(" + ") || "Super + Savings − Liabilities";

  const stats = [
    {
      icon: Wallet,
      label: "Net Worth",
      value: formatCurrency(netWorth),
      valueClass: netWorth >= 0 ? "text-emerald-600" : "text-rose-600",
      sub: netWorthBreakdown || "Super + Savings − Liabilities",
    },
    {
      icon: GraduationCap,
      label: "HECS Debt",
      value:
        profile.hasHECS && profile.hecsAmount
          ? formatCurrency(profile.hecsAmount)
          : "$0",
      sub: profile.hasHECS && profile.hecsAmount ? "Tap for details" : "No debt",
    },
    {
      icon: Building2,
      label: "Super Balance",
      value: formatCurrency(profile.superBalance ?? 0),
      sub: profile.superFund || "AustralianSuper",
    },
    {
      icon: Percent,
      label: "Tax Bracket",
      value: `${Math.round((calculateTotalTax(income) / income) * 100)}%`,
      sub: `You earn ${formatCurrency(income)}/yr`,
    },
  ];

  const topCategories =
    profile.spendingData?.categories
      ?.slice(0, 3)
      .sort((a, b) => b.amount - a.amount) ?? [];
  const totalSpent = profile.spendingData?.totalOutgoings ?? 0;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto min-h-0 animate-fade-in bg-[var(--surface)]">
      <header className="px-6 pt-8 pb-6 bg-white border-b border-[var(--border)]">
        <h1 className="text-[22px] font-bold text-[var(--dark-text)] tracking-tight">
          Good morning, {profile.fullName?.trim() ? profile.fullName.trim().split(/\s+/)[0] : "there"} 👋
        </h1>
        {profile.occupation ? (
          <p className="text-[var(--muted)] text-[14px] mt-1">
            Here&apos;s what matters for you as a {profile.occupation}
          </p>
        ) : (
          <p className="text-[var(--muted)] text-[14px] mt-1">
            Your financial snapshot
          </p>
        )}
      </header>

      <div className="flex-1 px-6 py-6 pb-28">
        <section className="mb-7">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
            Overview
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => {
              const Icon = s.icon;
              const isHecs = s.label === "HECS Debt";
              return (
                <button
                  key={s.label}
                  onClick={isHecs ? onHecsTap : undefined}
                  className={`rounded-2xl bg-white border border-[var(--border)] p-4 shadow-sm text-left w-full ${
                    isHecs
                      ? "hover:border-[var(--primary)]/30 hover:bg-blue-50/30 transition-colors"
                      : ""
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center">
                    <Icon
                      size={18}
                      className="text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                  </div>
                  <p className="text-[11px] font-medium text-[var(--muted)] mt-3 uppercase tracking-wide">
                    {s.label}
                  </p>
                  <p
                    className={`text-[20px] font-bold mt-0.5 ${
                      s.label === "Net Worth" ? s.valueClass : "text-[var(--dark-text)]"
                    }`}
                  >
                    {s.value}
                  </p>
                  <p className="text-[12px] text-[var(--muted)] mt-1 truncate">
                    {s.sub}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mb-7">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
            Est. Monthly Surplus
          </h2>
          <div
            className={`rounded-2xl p-5 border shadow-sm ${
              monthlySurplus > 0
                ? "bg-emerald-50 border-emerald-100"
                : monthlySurplus < 0
                  ? "bg-rose-50 border-rose-100"
                  : "bg-amber-50 border-amber-100"
            }`}
          >
            <p
              className={`text-[24px] font-bold ${
                monthlySurplus > 0
                  ? "text-emerald-700"
                  : monthlySurplus < 0
                    ? "text-rose-700"
                    : "text-amber-700"
              }`}
            >
              {formatCurrency(monthlySurplus)}
            </p>
            <p className="text-[13px] text-[var(--muted)] mt-1">
              {profile.spendingData
                ? "After tax, housing & analysed spending"
                : "After tax and housing costs"}
            </p>
          </div>
        </section>

        {profile.spendingData && topCategories.length > 0 && (
          <section className="mb-7">
            <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
              Last Month&apos;s Spending
            </h2>
            <div className="rounded-2xl bg-white border border-[var(--border)] p-4 shadow-sm">
              <div className="space-y-4">
                {topCategories.map((c) => (
                  <div key={c.name} className="flex items-center gap-3">
                    <span className="text-lg flex-shrink-0">{c.emoji}</span>
                    <span className="text-[14px] text-[var(--dark-text)] flex-shrink-0 w-24">
                      {c.name}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="h-2 rounded-full bg-[var(--border)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--primary)]/70 rounded-full transition-all"
                          style={{
                            width: `${
                              totalSpent > 0
                                ? Math.min(
                                    100,
                                    (c.amount / totalSpent) * 100
                                  )
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-[14px] font-medium flex-shrink-0">
                      {formatCurrency(c.amount)}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[12px] text-[var(--muted)] mt-3">
                {profile.spendingData.transactionCount} transactions analysed
              </p>
            </div>
          </section>
        )}

        <section className="mb-7">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
            Key numbers
          </h2>
          <div className="rounded-2xl bg-white border border-[var(--border)] overflow-hidden shadow-sm">
            <div className="px-5 py-4 flex justify-between items-center border-b border-[var(--border)]">
              <span className="text-[14px] text-[var(--dark-text)]">
                Take-home (approx)
              </span>
              <span className="text-[14px] font-semibold text-[var(--dark-text)]">
                {formatCurrency(monthlyTakeHome)}/mo
              </span>
            </div>
            <div className="px-5 py-4 flex justify-between items-center border-b border-[var(--border)]">
              <span className="text-[14px] text-[var(--dark-text)]">
                HECS repayment
              </span>
              <span className="text-[14px] font-semibold text-[var(--dark-text)]">
                {formatCurrency(hecsMonthly)}/mo
              </span>
            </div>
            <div className="px-5 py-4 flex justify-between items-center">
              <span className="text-[14px] text-[var(--dark-text)]">
                Employer super
              </span>
              <span className="text-[14px] font-semibold text-[var(--dark-text)]">
                11% of salary
              </span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
            Insights
          </h2>
          <button
            onClick={onInsightsTap}
            className="w-full py-4 px-5 rounded-2xl bg-[var(--primary)] text-white font-semibold text-[15px] flex items-center justify-between hover:bg-[var(--primary-hover)] transition-colors shadow-sm"
          >
            <span className="flex items-center gap-2">
              <TrendingUp size={18} strokeWidth={2.5} />
              Vise found 9 insights for you
            </span>
            <ArrowRight size={18} strokeWidth={2.5} />
          </button>
        </section>
      </div>
    </div>
  );
}
