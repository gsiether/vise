"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, CloudUpload } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import {
  DEFAULT_PROFILE,
  type UserProfile,
  type SpendingData,
} from "@/context/ProfileContext";

const TOTAL_STEPS = 13;

const EMPLOYMENT_TYPES = [
  { id: "fulltime", label: "Full-time", sub: "Permanent, regular hours" },
  { id: "parttime", label: "Part-time", sub: "Permanent, reduced hours" },
  { id: "casual", label: "Casual", sub: "Flexible, no guaranteed hours" },
  { id: "contractor", label: "Contractor", sub: "Self-employed or ABN" },
] as const;

const HOUSING_OPTIONS = [
  { id: "renting", label: "Renting" },
  { id: "mortgage", label: "Mortgage" },
  { id: "home", label: "Living at home" },
  { id: "own", label: "Own outright" },
] as const;

const SUPER_FUNDS = [
  "AustralianSuper",
  "Hostplus",
  "REST",
  "Aware Super",
  "UniSuper",
  "CFS",
  "Australian Retirement Trust",
  "MLC",
  "Not sure",
  "Other",
] as const;


function getAgeGroupFromDOB(dob: string | null): string {
  if (!dob) return "26-30";
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  if (age < 18) return "18-21";
  if (age <= 21) return "18-21";
  if (age <= 25) return "22-25";
  if (age <= 30) return "26-30";
  if (age <= 35) return "31-35";
  if (age <= 40) return "36-40";
  return "40+";
}

const LIFE_STAGES = [
  "Recently graduated",
  "First job",
  "Changed careers",
  "Side hustle",
  "Starting a family",
  "Saving for first home",
  "Already investing",
  "Building a business",
] as const;

const GOAL_OPTIONS = [
  { id: "home", icon: "🏠", label: "Buy a home" },
  { id: "hecs", icon: "📚", label: "Pay off HECS" },
  { id: "rainy", icon: "☂️", label: "Build a rainy day fund" },
  { id: "invest", icon: "📈", label: "Start investing" },
  { id: "travel", icon: "✈️", label: "Save for travel" },
  { id: "debt", icon: "🚗", label: "Pay off a car or debt" },
  { id: "business", icon: "💼", label: "Start a business" },
  { id: "peace", icon: "🧘", label: "Financial peace of mind" },
] as const;

const LOADING_MESSAGES = [
  "Vise is building your profile...",
  "Calculating your HECS...",
  "Checking your super...",
  "Finding your insights...",
  "Almost ready...",
];

function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatInputAsCurrency(value: string): string {
  const num = value.replace(/\D/g, "");
  if (!num) return "";
  const n = parseInt(num, 10);
  return n.toLocaleString("en-AU");
}

export default function Screen2Onboarding({ onComplete }: { onComplete: () => void }) {
  const { setProfile } = useProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [income, setIncome] = useState(72000);
  const [occupation, setOccupation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [housingType, setHousingType] = useState("");
  const [rentAmount, setRentAmount] = useState<string>("");
  const [mortgageRepayment, setMortgageRepayment] = useState<string>("");
  const [mortgageBalance, setMortgageBalance] = useState<string>("");
  const [hasHECS, setHasHECS] = useState<boolean | null>(null);
  const [hecsAmount, setHecsAmount] = useState<string>("34,200");
  const [superFund, setSuperFund] = useState("");
  const [superBalance, setSuperBalance] = useState<string>("12,500");
  const [savingsAmount, setSavingsAmount] = useState<string>("5,000");
  const [lifeStage, setLifeStage] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [primaryGoal, setPrimaryGoal] = useState("");
  const [statementFile, setStatementFile] = useState<File | null>(null);
  const [statementProcessing, setStatementProcessing] = useState(false);
  const [spendingData, setSpendingData] = useState<SpendingData | null>(null);
  const [loadingMessageIdx, setLoadingMessageIdx] = useState(0);

  const progress = (step / TOTAL_STEPS) * 100;

  const parseNumber = (s: string): number =>
    parseInt(s.replace(/\D/g, ""), 10) || 0;

  const canProceed = (): boolean => {
    switch (step) {
      case 1:
        return fullName.trim().length >= 2;
      case 2:
        return true;
      case 3:
        return !!employmentType;
      case 4:
        if (!housingType) return false;
        if (housingType === "renting") return parseNumber(rentAmount) > 0;
        if (housingType === "mortgage")
          return parseNumber(mortgageRepayment) > 0 && parseNumber(mortgageBalance) >= 0;
        return true;
      case 5:
        return hasHECS !== null && (hasHECS === false || parseNumber(hecsAmount) > 0);
      case 6:
        return !!superFund;
      case 7:
        return parseNumber(superBalance) >= 0;
      case 8:
        return true;
      case 9:
        return true;
      case 10:
        return goals.length > 0;
      case 11:
        return !!primaryGoal;
      case 12:
        return spendingData !== null || !statementFile;
      case 13:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      if (step === 12) setStep(13);
      else setStep(step + 1);
    }
  };

  const buildProfileAndComplete = () => {
    const p: UserProfile = {
      ...DEFAULT_PROFILE,
      fullName: fullName.trim(),
      dateOfBirth: dateOfBirth || null,
      income,
      annualIncome: income,
      occupation,
      employmentType,
      housingType,
      rentAmount: housingType === "renting" ? parseNumber(rentAmount) : null,
      mortgageRepayment:
        housingType === "mortgage" ? parseNumber(mortgageRepayment) : null,
      mortgageBalance:
        housingType === "mortgage" ? parseNumber(mortgageBalance) : null,
      hasHECS: hasHECS ?? false,
      hasHecs: hasHECS ?? false,
      hecsAmount: hasHECS ? parseNumber(hecsAmount) : null,
      superFund,
      superBalance: parseNumber(superBalance),
      savingsAmount: parseNumber(savingsAmount),
      ageGroup: getAgeGroupFromDOB(dateOfBirth || null),
      lifeStage,
      goals,
      primaryGoal,
      spendingData,
    };
    setProfile(p);
    onComplete();
  };

  const handleBack = () => {
    if (step === 13) return;
    setStep((s) => Math.max(1, s - 1));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatementFile(file);
    setStatementProcessing(true);

    try {
      const text = await file.text();
      const res = await fetch("/api/parse-statement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      if (res.ok && data.categories) {
        setSpendingData({
          categories: data.categories,
          totalOutgoings: data.totalOutgoings ?? 0,
          transactionCount: data.transactionCount ?? 0,
        });
      }
    } catch {
      setSpendingData(null);
    } finally {
      setStatementProcessing(false);
    }
  };

  const toggleLifeStage = (item: string) => {
    setLifeStage((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Step 13: Loading screen with rotating messages
  useEffect(() => {
    if (step !== 13) return;
    const interval = setInterval(() => {
      setLoadingMessageIdx((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 800);
    const timeout = setTimeout(() => {
      clearInterval(interval);
      buildProfileAndComplete();
    }, 3000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [step]);

  if (step === 13) {
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-10 animate-fade-in bg-white">
        <h1 className="text-2xl font-bold text-[var(--dark-text)] mb-8">
          Vise
        </h1>
        <div className="w-full max-w-[240px] h-1.5 bg-[var(--border)] rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-[var(--primary)] rounded-full transition-all duration-300"
            style={{ width: "100%" }}
          />
        </div>
        <p className="text-[var(--muted)] text-[14px] animate-pulse">
          {LOADING_MESSAGES[loadingMessageIdx]}
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col animate-fade-in bg-white overflow-hidden">
      <header className="flex-shrink-0 px-6 pt-6 pb-4 border-b border-[var(--border)]">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handleBack}
            className="p-2 -ml-2 rounded-lg hover:bg-[var(--surface)] transition-colors text-[var(--muted)] disabled:opacity-0 disabled:pointer-events-none"
            disabled={step === 1}
            aria-label="Back"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
          <span className="text-[13px] font-medium text-[var(--muted)]">
            Step {step} of {TOTAL_STEPS}
          </span>
          <div className="w-9" />
        </div>
        <div className="h-0.5 w-full bg-[var(--border)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--primary)] rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {/* Step 1: Full Name + DOB */}
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              Let&apos;s get to know you
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              We use this to personalise your experience.
            </p>
            <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
              Full name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Smith"
              className="w-full py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 mb-5"
            />
            <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
              Date of birth
            </label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              max={new Date().toISOString().slice(0, 10)}
              min="1920-01-01"
              className="w-full py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
            />
            <p className="text-[12px] text-[var(--muted)] mt-2">
              Optional — helps us personalise age-relevant content
            </p>
          </div>
        )}

        {/* Step 2: Income */}
        {step === 2 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              What&apos;s your annual income?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              We use this to estimate tax, HECS, and super.
            </p>
            <p className="text-3xl font-bold text-[var(--dark-text)] text-center py-4">
              {formatCurrency(income)}
            </p>
            <input
              type="range"
              min={30000}
              max={200000}
              step={1000}
              value={income}
              onChange={(e) => setIncome(Number(e.target.value))}
              className="range-primary w-full cursor-pointer mb-6"
            />
            <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
              What do you do for work?
            </label>
            <input
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="e.g. Software Engineer, Nurse, Freelance Designer"
              className="w-full py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
            />
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              How do you work?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Affects super contributions and entitlements.
            </p>
            <div className="space-y-2">
              {EMPLOYMENT_TYPES.map((e) => (
                <button
                  key={e.id}
                  onClick={() => setEmploymentType(e.id)}
                  className={`w-full py-3.5 px-4 rounded-xl text-left border transition-all ${
                    employmentType === e.id
                      ? "border-[var(--primary)] bg-[var(--primary)]/5"
                      : "border-[var(--border)] hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`block font-medium text-[14px] ${
                      employmentType === e.id ? "text-[var(--primary)]" : "text-[var(--dark-text)]"
                    }`}
                  >
                    {e.label}
                  </span>
                  <span className="block text-[12px] text-[var(--muted)] mt-0.5">
                    {e.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              What&apos;s your housing situation?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Helps us estimate your monthly surplus.
            </p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {HOUSING_OPTIONS.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setHousingType(h.id)}
                  className={`py-3.5 rounded-xl text-[14px] font-medium border transition-all ${
                    housingType === h.id
                      ? "border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
            {housingType === "renting" && (
              <div className="mb-4">
                <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
                  Monthly rent ($)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                    $
                  </span>
                  <input
                    type="text"
                    value={rentAmount}
                    onChange={(e) =>
                      setRentAmount(formatInputAsCurrency(e.target.value))
                    }
                    placeholder="e.g. 1,800"
                    className="w-full py-3.5 pl-8 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
                  />
                </div>
              </div>
            )}
            {housingType === "mortgage" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
                    Monthly repayment ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                      $
                    </span>
                    <input
                      type="text"
                      value={mortgageRepayment}
                      onChange={(e) =>
                        setMortgageRepayment(formatInputAsCurrency(e.target.value))
                      }
                      placeholder="e.g. 2,400"
                      className="w-full py-3.5 pl-8 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
                    Remaining loan balance ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                      $
                    </span>
                    <input
                      type="text"
                      value={mortgageBalance}
                      onChange={(e) =>
                        setMortgageBalance(formatInputAsCurrency(e.target.value))
                      }
                      placeholder="e.g. 420,000"
                      className="w-full py-3.5 pl-8 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 5: HECS */}
        {step === 5 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              Do you have a HECS-HELP debt?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Repayments start automatically once you earn above $54,435.
            </p>
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setHasHECS(true)}
                className={`flex-1 py-3.5 rounded-xl text-[14px] font-medium border transition-all ${
                  hasHECS === true
                    ? "border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]"
                    : "border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                Yes
              </button>
              <button
                onClick={() => setHasHECS(false)}
                className={`flex-1 py-3.5 rounded-xl text-[14px] font-medium border transition-all ${
                  hasHECS === false
                    ? "border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]"
                    : "border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                No
              </button>
            </div>
            {hasHECS === true && (
              <div>
                <label className="block text-[13px] font-medium text-[var(--muted)] mb-2">
                  How much do you owe?
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                    $
                  </span>
                  <input
                    type="text"
                    value={hecsAmount}
                    onChange={(e) =>
                      setHecsAmount(formatInputAsCurrency(e.target.value))
                    }
                    placeholder="e.g. 34,200"
                    className="w-full py-3.5 pl-8 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
                  />
                </div>
                <p className="text-[12px] text-[var(--muted)] mt-2">
                  Find this at my.gov.au or your ATO online account. The repayment
                  threshold is $54,435.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step 6: Super fund */}
        {step === 6 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              Which super fund are you with?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Helps us tailor retirement and savings insights.
            </p>
            <select
              value={superFund}
              onChange={(e) => setSuperFund(e.target.value)}
              className="w-full py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-medium text-[var(--dark-text)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
            >
              <option value="">Select your fund</option>
              {SUPER_FUNDS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Step 7: Super balance */}
        {step === 7 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              What&apos;s your super balance?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Find this in your super fund&apos;s app or at my.gov.au
            </p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                $
              </span>
              <input
                type="text"
                value={superBalance}
                onChange={(e) =>
                  setSuperBalance(formatInputAsCurrency(e.target.value))
                }
                placeholder="e.g. 12,500"
                className="w-full py-3.5 pl-8 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)]"
              />
            </div>
          </div>
        )}

        {/* Step 8: Savings */}
        {step === 8 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              How much do you have in savings?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Excluding super — helps us recommend emergency fund targets.
            </p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                $
              </span>
              <input
                type="text"
                value={savingsAmount}
                onChange={(e) =>
                  setSavingsAmount(formatInputAsCurrency(e.target.value))
                }
                placeholder="e.g. 5,000"
                className="w-full py-3.5 pl-8 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            </div>
          </div>
        )}

        {/* Step 9: Life stage (age derived from DOB in step 1) */}
        {step === 9 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              Where are you at in life?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Select all that apply — helps us tailor your insights.
            </p>
            <div className="flex flex-wrap gap-2">
              {LIFE_STAGES.map((item) => (
                <button
                  key={item}
                  onClick={() => toggleLifeStage(item)}
                  className={`px-4 py-2 rounded-xl text-[13px] font-medium border transition-all ${
                    lifeStage.includes(item)
                      ? "border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 10: Goals */}
        {step === 10 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              What are you working towards?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Select all that apply
            </p>
            <div className="grid grid-cols-2 gap-3">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.id}
                  onClick={() => toggleGoal(g.id)}
                  className={`flex flex-col items-center justify-center py-4 px-3 rounded-xl border transition-all relative ${
                    goals.includes(g.id)
                      ? "border-[var(--primary)] bg-[var(--primary)]/5"
                      : "border-[var(--border)] hover:border-slate-300"
                  }`}
                >
                  {goals.includes(g.id) && (
                    <span className="absolute top-2 right-2 text-[var(--primary)] text-lg">
                      ✓
                    </span>
                  )}
                  <span className="text-2xl mb-1">{g.icon}</span>
                  <span
                    className={`text-[13px] font-medium text-center ${
                      goals.includes(g.id) ? "text-[var(--primary)]" : "text-[var(--dark-text)]"
                    }`}
                  >
                    {g.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 11: Primary goal */}
        {step === 11 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              What&apos;s your #1 priority right now?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              We&apos;ll prioritise insights for this.
            </p>
            <div className="space-y-2">
              {goals.map((goalId) => {
                const g = GOAL_OPTIONS.find((x) => x.id === goalId);
                if (!g) return null;
                return (
                  <button
                    key={g.id}
                    onClick={() => setPrimaryGoal(g.id)}
                    className={`w-full py-3.5 px-4 rounded-xl text-left border transition-all flex items-center gap-3 ${
                      primaryGoal === g.id
                        ? "border-[var(--primary)] bg-[var(--primary)]/5"
                        : "border-[var(--border)] hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        primaryGoal === g.id
                          ? "border-[var(--primary)] bg-[var(--primary)]"
                          : "border-[var(--border)]"
                      }`}
                    >
                      {primaryGoal === g.id && (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </span>
                    <span className="text-xl">{g.icon}</span>
                    <span
                      className={`font-medium text-[14px] ${
                        primaryGoal === g.id ? "text-[var(--primary)]" : "text-[var(--dark-text)]"
                      }`}
                    >
                      {g.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 12: Bank statement */}
        {step === 12 && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold text-[var(--dark-text)] mb-1">
              Want deeper insights?
            </h2>
            <p className="text-[var(--muted)] text-[13px] mb-6">
              Upload last month&apos;s bank statement and Vise will analyse
              your real spending patterns.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            {!statementFile ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={statementProcessing}
                className="w-full py-12 rounded-2xl border-2 border-dashed border-[var(--border)] flex flex-col items-center gap-3 hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5 transition-colors disabled:opacity-50"
              >
                {statementProcessing ? (
                  <>
                    <div className="w-12 h-12 rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin" />
                    <span className="text-[var(--dark-text)] font-medium">
                      Analysing your statement...
                    </span>
                  </>
                ) : (
                  <>
                    <CloudUpload size={40} className="text-[var(--muted)]" />
                    <span className="text-[var(--dark-text)] font-medium">
                      Tap to upload PDF or CSV
                    </span>
                    <span className="text-[13px] text-[var(--muted)]">
                      Bank exports work best
                    </span>
                  </>
                )}
              </button>
            ) : spendingData ? (
              <div className="rounded-2xl border border-[var(--border)] p-4 bg-white space-y-4">
                <p className="font-semibold text-[var(--dark-text)]">
                  Last month&apos;s spending
                </p>
                <div className="space-y-2">
                  {spendingData.categories.slice(0, 3).map((c) => (
                    <div key={c.name} className="flex items-center gap-2">
                      <div
                        className="h-2 rounded-full bg-[var(--primary)]/30"
                        style={{
                          width: `${
                            spendingData!.totalOutgoings > 0
                              ? (c.amount / spendingData!.totalOutgoings) * 100
                              : 0
                          }%`,
                        }}
                      />
                      <span className="text-sm text-[var(--muted)] flex-1">
                        {c.emoji} {c.name}
                      </span>
                      <span className="text-sm font-medium">
                        {formatCurrency(c.amount)}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[12px] text-[var(--muted)]">
                  Total: {formatCurrency(spendingData.totalOutgoings)} •{" "}
                  {spendingData.transactionCount} transactions
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[13px] text-[var(--primary)] font-medium"
                >
                  Upload a different file
                </button>
              </div>
            ) : null}
            <p className="text-[12px] text-[var(--muted)] mt-4 text-center">
              🔒 Your data is processed privately and never stored.
            </p>
            <button
              onClick={() => {
                setSpendingData(null);
                setStatementFile(null);
                setStep(13);
              }}
              className="w-full mt-6 text-[var(--muted)] text-[14px] font-medium"
            >
              Skip for now →
            </button>
          </div>
        )}
      </div>

      {step < 13 && (
        <footer className="flex-shrink-0 px-6 py-5 border-t border-[var(--border)] bg-white">
          <button
            onClick={handleNext}
            disabled={
              step === 12
                ? statementProcessing
                : !canProceed()
            }
            className="w-full py-4 rounded-xl font-semibold text-[15px] text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
          >
            {step === 11 ? "Build my profile" : "Continue"}
            <ChevronRight size={18} strokeWidth={2.5} />
          </button>
        </footer>
      )}
    </div>
  );
}
