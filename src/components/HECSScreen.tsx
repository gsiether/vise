"use client";

import {
  ChevronLeft,
  GraduationCap,
  TrendingUp,
  Calendar,
  Info,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import {
  getHecsAnnualRepayment,
  getHecsMonthlyRepayment,
  isAboveRepaymentThreshold,
  estimateHecsPayoffYears,
  HECS_THRESHOLD,
} from "@/utils/hecs";

export default function HECSScreen({
  onBack,
  hecsAmount,
  annualIncome,
}: {
  onBack: () => void;
  hecsAmount: number;
  annualIncome: number;
}) {
  const aboveThreshold = isAboveRepaymentThreshold(annualIncome);
  const annualRepayment = getHecsAnnualRepayment(annualIncome);
  const monthlyRepayment = getHecsMonthlyRepayment(annualIncome);
  const payoffYears = estimateHecsPayoffYears(hecsAmount, annualIncome);
  const payoffYear = new Date().getFullYear() + payoffYears;

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: "AUD",
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(n);

  const hasDebt = hecsAmount > 0;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto min-h-0 animate-fade-in bg-[var(--surface)]">
      <header className="flex-shrink-0 px-6 pt-6 pb-4 bg-white border-b border-[var(--border)]">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--dark-text)] mb-4 -ml-1"
          aria-label="Back"
        >
          <ChevronLeft size={20} strokeWidth={2.5} />
          <span className="text-[15px] font-medium">Back</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center">
            <GraduationCap size={24} className="text-indigo-600" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-[22px] font-bold text-[var(--dark-text)]">
              HECS-HELP
            </h1>
            <p className="text-[var(--muted)] text-[14px]">Your debt overview</p>
          </div>
        </div>
      </header>

      <div className="flex-1 px-6 py-6 pb-28 space-y-6">
        <section className="rounded-2xl bg-white border border-[var(--border)] p-5 shadow-sm">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-3">
            Your debt
          </h2>
          <p className="text-[28px] font-bold text-[var(--dark-text)]">
            {formatCurrency(hecsAmount)}
          </p>
          <p className="text-[13px] text-[var(--muted)] mt-1">
            {hasDebt ? "Indexed to CPI each year on 1 June" : "No HECS-HELP debt recorded"}
          </p>
        </section>

        <section className="rounded-2xl bg-white border border-[var(--border)] p-5 shadow-sm">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
            Repayment status
          </h2>
          {hasDebt && aboveThreshold ? (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <CheckCircle size={20} className="text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-800 text-[15px]">
                  You&apos;re making repayments
                </p>
                <p className="text-emerald-700 text-[13px] mt-1">
                  Your income (≈{formatCurrency(annualIncome)}/yr) is above the $
                  {HECS_THRESHOLD.toLocaleString()} threshold. Repayments are
                  automatically deducted from your pay.
                </p>
              </div>
            </div>
          ) : hasDebt ? (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100">
              <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-800 text-[15px]">
                  No repayments yet
                </p>
                <p className="text-amber-700 text-[13px] mt-1">
                  Your income is below the ${HECS_THRESHOLD.toLocaleString()}{" "}
                  threshold. Once you earn more, the ATO will automatically
                  deduct repayments from your salary.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <CheckCircle size={20} className="text-slate-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-700 text-[15px]">
                  No HECS debt
                </p>
                <p className="text-slate-600 text-[13px] mt-1">
                  You don&apos;t have a HECS-HELP debt. The info below may still be useful if you&apos;re helping others or considering study.
                </p>
              </div>
            </div>
          )}
        </section>

        {aboveThreshold && (
          <section className="rounded-2xl bg-white border border-[var(--border)] p-5 shadow-sm">
            <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4">
              Your repayments
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[12px] text-[var(--muted)]">Per year</p>
                <p className="text-[20px] font-bold text-[var(--dark-text)]">
                  {formatCurrency(annualRepayment)}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[var(--muted)]">Per month</p>
                <p className="text-[20px] font-bold text-[var(--dark-text)]">
                  {formatCurrency(monthlyRepayment)}
                </p>
              </div>
            </div>
            <p className="text-[12px] text-[var(--muted)] mt-3">
              Based on your repayment income. Deducted automatically via the tax
              system.
            </p>
          </section>
        )}

        {aboveThreshold && annualRepayment > 0 && (
          <section className="rounded-2xl bg-white border border-[var(--border)] p-5 shadow-sm">
            <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-3">
              Estimated payoff
            </h2>
            <p className="text-[22px] font-bold text-[var(--dark-text)]">
              ~{payoffYear}
            </p>
            <p className="text-[13px] text-[var(--muted)] mt-1">
              Approximately {payoffYears} years at your current repayment rate
            </p>
          </section>
        )}

        <section className="rounded-2xl bg-white border border-[var(--border)] p-5 shadow-sm">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4 flex items-center gap-2">
            <Calendar size={14} />
            Indexation (each 1 June)
          </h2>
          <p className="text-[14px] text-[var(--dark-text)] leading-relaxed">
            Your HECS debt increases with inflation (CPI) each year — it
            doesn&apos;t accrue interest. In 2024, indexation was 4.7%. Budget
            changes may cap future indexation at the lower of CPI or wages.
          </p>
        </section>

        <section className="rounded-2xl bg-white border border-[var(--border)] p-5 shadow-sm">
          <h2 className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-4 flex items-center gap-2">
            <Info size={14} />
            Key facts
          </h2>
          <ul className="space-y-3 text-[14px] text-[var(--dark-text)]">
            <li className="flex gap-2">
              <span className="text-[var(--primary)]">•</span>
              Repayment income = taxable income + reportable fringe benefits +
              reportable super + net investment loss
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--primary)]">•</span>
              Voluntary repayments can be made anytime (no bonus)
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--primary)]">•</span>
              Check your balance via myGov or the ATO app
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--primary)]">•</span>
              Some people make voluntary repayments before 1 June to reduce the
              amount that gets indexed
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
