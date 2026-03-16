"use client";

import { useProfile, DEMO_PROFILE } from "@/context/ProfileContext";

export default function Screen1Welcome({
  onGetStarted,
  onTryDemo,
}: {
  onGetStarted: () => void;
  onTryDemo?: () => void;
}) {
  const { setProfile } = useProfile();

  const handleTryDemo = () => {
    setProfile(DEMO_PROFILE);
    onTryDemo?.();
  };

  return (
    <div className="h-full min-h-[844px] flex flex-col items-center justify-center px-8 py-12 animate-fade-in bg-gradient-to-b from-[#F0F7FF] to-white relative overflow-hidden">
      <div className="relative z-10 w-full max-w-[320px] flex flex-col">
        {/* TOP SECTION */}
        <div className="text-center mb-10">
          <h1 className="text-[36px] font-bold text-[#0F172A] tracking-tight leading-tight mb-3 font-sans">
            Vise
          </h1>
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[13px] font-medium">
            Financial clarity for young Australians
          </span>
        </div>

        {/* MIDDLE SECTION — Value proposition rows */}
        <div className="space-y-5 mb-12">
          <div className="flex gap-4 items-start">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 text-xl">
              📊
            </div>
            <div>
              <p className="font-bold text-[#0F172A] text-[15px] leading-tight">
                See your full financial picture
              </p>
              <p className="text-[var(--muted)] text-[13px] mt-1 leading-relaxed">
                Super, HECS, savings and net worth — all in one place
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 text-xl">
              🎯
            </div>
            <div>
              <p className="font-bold text-[#0F172A] text-[15px] leading-tight">
                Get a personalised plan
              </p>
              <p className="text-[var(--muted)] text-[13px] mt-1 leading-relaxed">
                Based on your actual situation, not generic tips
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0 text-xl">
              💬
            </div>
            <div>
              <p className="font-bold text-[#0F172A] text-[15px] leading-tight">
                Ask anything, in plain English
              </p>
              <p className="text-[var(--muted)] text-[13px] mt-1 leading-relaxed">
                No jargon. No judgment. No $300/hr invoice.
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION */}
        <button
          onClick={onGetStarted}
          className="w-full py-4 rounded-xl font-semibold text-[16px] text-white bg-[#2563EB] hover:opacity-90 active:scale-[0.98] transition-all duration-200"
        >
          Get started — it&apos;s free
        </button>
        {onTryDemo && (
          <button
            onClick={handleTryDemo}
            className="w-full py-3 mt-3 rounded-xl font-medium text-[15px] text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] active:scale-[0.98] transition-all duration-200"
          >
            Try with sample data →
          </button>
        )}
        <p className="text-center text-[var(--muted)] text-xs mt-4">
          Educational only · Not financial advice · Built for young Australians
        </p>
      </div>
    </div>
  );
}
