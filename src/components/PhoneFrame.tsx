"use client";

export default function PhoneFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-[390px] min-h-[844px] max-h-[90vh] bg-white rounded-[2.25rem] shadow-xl overflow-hidden flex flex-col border border-slate-200/60">
      <span className="absolute top-4 right-5 z-50 text-[10px] font-medium text-[var(--muted)] bg-slate-100/95 px-2.5 py-1 rounded-full border border-[var(--border)] backdrop-blur-sm">
        Demo Mode
      </span>
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {children}
      </div>
    </div>
  );
}
