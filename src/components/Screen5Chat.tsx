"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";

const STARTER_PROMPTS = [
  "How does HECS indexation work?",
  "What should I know about my super?",
  "How do tax brackets work in Australia?",
  "Am I on track with my savings goals?",
  "What's my estimated monthly surplus?",
];

const WELCOME_MESSAGE = `Hi! I'm Vise. Ask me anything about your finances — HECS, super, tax, savings goals, or how your numbers add up. I have your profile loaded and can personalise my answers.`;

export default function Screen5Chat() {
  const { profile } = useProfile();
  const [messages, setMessages] =
    useState<{ role: "user" | "assistant"; content: string }[]>(() => [
      { role: "assistant", content: WELCOME_MESSAGE },
    ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput("");
    setMessages((m) => [...m, { role: "user", content: trimmed }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content: trimmed }],
          profile: {
            fullName: profile.fullName,
            dateOfBirth: profile.dateOfBirth,
            income: profile.income ?? profile.annualIncome,
            occupation: profile.occupation,
            employmentType: profile.employmentType,
            housingType: profile.housingType,
            rentAmount: profile.rentAmount,
            mortgageRepayment: profile.mortgageRepayment,
            mortgageBalance: profile.mortgageBalance,
            hasHECS: profile.hasHECS ?? profile.hasHecs,
            hecsAmount: profile.hecsAmount,
            superFund: profile.superFund,
            superBalance: profile.superBalance,
            savingsAmount: profile.savingsAmount,
            ageGroup: profile.ageGroup,
            lifeStage: profile.lifeStage,
            goals: profile.goals,
            primaryGoal: profile.primaryGoal,
            goalItems: profile.goalItems,
            spendingData: profile.spendingData,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            content:
              data.error || "Something went wrong. Please try again.",
          },
        ]);
        return;
      }

      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.message || "" },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "Network error. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleChipTap = (prompt: string) => {
    if (loading) return;
    setInput(prompt);
    sendMessage(prompt);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 animate-fade-in bg-[var(--surface)]">
      <header className="px-6 pt-8 pb-5 flex-shrink-0 bg-white border-b border-[var(--border)]">
        <h1 className="text-[22px] font-bold text-[var(--dark-text)] tracking-tight">
          Ask Vise
        </h1>
        <p className="text-[var(--muted)] text-[14px] mt-1">
          Understand your finances — ask anything
        </p>
      </header>

      <div className="flex gap-2 px-6 py-3 overflow-x-auto flex-shrink-0 bg-white border-b border-[var(--border)]">
        {STARTER_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => handleChipTap(p)}
            disabled={loading}
            className="flex-shrink-0 px-4 py-2.5 rounded-xl bg-[var(--surface)] text-[13px] font-medium text-[var(--dark-text)] hover:bg-slate-200 transition-colors border border-[var(--border)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {p}
          </button>
        ))}
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-5 space-y-4 min-h-0"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[88%] px-4 py-3 rounded-2xl text-[14px] leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--primary)] text-white rounded-br-md"
                  : "bg-white border border-[var(--border)] text-[var(--dark-text)] rounded-bl-md shadow-sm"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-[var(--border)] text-[var(--muted)] text-[14px] shadow-sm">
              Thinking...
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex gap-2 p-4 pt-3 pb-7 bg-white border-t border-[var(--border)] flex-shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          disabled={loading}
          className="flex-1 py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--dark-text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 text-[14px]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex-shrink-0 w-12 h-12 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--primary-hover)] transition-colors"
          aria-label="Send"
        >
          <Send size={18} strokeWidth={2.5} />
        </button>
      </form>
    </div>
  );
}
