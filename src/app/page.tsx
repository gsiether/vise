"use client";

import { useState } from "react";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { ViseLogo } from "@/components/ViseLogo";

const HOW_ID = "how-it-works";
const SIGNUP_ID = "signup";

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    setErrorMessage("");

    if (honeypot) {
      setStatus("success");
      return;
    }
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage("Please enter your email.");
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, website: honeypot || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.message || "Something went wrong. Try again.");
        return;
      }
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 overflow-x-hidden">
      {/* Animated gradient mesh background */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden -z-10"
        aria-hidden
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#fafafa_0%,#f4f4f5_100%)]" />
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="absolute bottom-32 -left-24 w-64 h-64 rounded-full bg-indigo-100/40 blur-3xl" />
      </div>

      {/* Header / Nav */}
      <header className="sticky top-0 z-50 px-4 py-3 bg-white/95 backdrop-blur-sm border-b border-gray-200/80">
        <div className="max-w-4xl mx-auto flex items-center justify-center gap-3">
          <ViseLogo size={32} />
          <span className="text-lg font-bold text-gray-900">Vise</span>
        </div>
      </header>

      {/* A) HERO */}
      <section className="relative px-4 pt-16 pb-24 sm:pt-20 sm:pb-32 max-w-3xl mx-auto text-center">
        {/* Logo + Brand name */}
        <div className="flex flex-col items-center gap-3 mb-6 animate-fade-up" style={{ animationDelay: "0ms" }}>
          <ViseLogo size={80} className="drop-shadow-lg" />
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900">
            Vise
          </h2>
        </div>
        <h1
          className="animate-fade-up text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-2 leading-[1.15] gradient-text"
          style={{ animationDelay: "120ms" }}
        >
          Finally understand your financial position.
        </h1>
        <p
          className="animate-fade-up text-lg sm:text-xl text-gray-600 mb-12 max-w-xl mx-auto leading-relaxed"
          style={{ animationDelay: "200ms" }}
        >
          Super, HECS, savings, and tax — brought together and explained
          clearly. Built for the generation that was never handed a financial
          advisor.
        </p>
        <div
          className="animate-fade-up flex flex-col sm:flex-row gap-4 justify-center"
          style={{ animationDelay: "280ms" }}
        >
          <button
            type="button"
            onClick={() => scrollTo(SIGNUP_ID)}
            className="group relative px-8 py-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-[var(--primary)] via-indigo-500 to-[#5856D6] active:scale-[0.98] transition-all duration-300 shadow-xl shadow-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/40 hover:scale-[1.02] overflow-hidden"
          >
            <span className="relative z-10">Get early access</span>
            <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          </button>
          <Link
            href="/demo"
            className="px-8 py-4 rounded-2xl font-semibold text-gray-700 bg-white border-2 border-gray-200 shadow-sm hover:border-indigo-300 hover:shadow-md active:scale-[0.98] transition-all text-center"
          >
            Try the demo →
          </Link>
        </div>
      </section>

      {/* B) STATEMENT */}
      <section className="relative py-20 sm:py-24 border-y border-gray-200/80 bg-white/50">
        <Reveal>
          <div className="max-w-[700px] mx-auto px-4 text-center">
            <div className="rounded-2xl bg-indigo-50/80 px-6 py-5 sm:px-8 sm:py-6 mb-6">
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                Financial advice exists. It&apos;s just not built for you.
              </p>
            </div>
            <p className="text-lg sm:text-xl text-gray-600 max-w-[600px] mx-auto leading-relaxed">
              It&apos;s built for people who already have money, already have
              assets, already know the right questions to ask. Vise is built for
              everyone else.
            </p>
          </div>
        </Reveal>
      </section>

      {/* C) HOW IT WORKS */}
      <section
        id={HOW_ID}
        className="relative px-4 py-20 sm:py-24 bg-white/40 border-b border-gray-200/80"
      >
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-16 text-gray-900">
              How it works
            </h2>
          </Reveal>
          <ol className="space-y-10 sm:space-y-12">
            {[
              {
                num: 1,
                gradient: "from-blue-500 to-indigo-600",
                title: "See your full picture",
                desc: "Super, HECS, savings, and net worth — together in one place for the first time. Know exactly where you stand.",
              },
              {
                num: 2,
                gradient: "from-indigo-500 to-violet-600",
                title: "Actually understand it",
                desc: "Plain English explanations of what your numbers mean. No jargon. No assumptions. No financial literacy degree required.",
              },
              {
                num: 3,
                gradient: "from-emerald-500 to-teal-600",
                title: "Know what to do next",
                desc: "Personalised to your actual situation — your income, your debt, your goals. Not generic tips from a Google search.",
              },
            ].map((item, i) => (
              <Reveal key={item.num} delay={i * 100}>
                <li className="flex gap-5 items-start group">
                  <span
                    className={`flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-500/25 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-indigo-500/30 transition-all duration-300`}
                  >
                    {item.num}
                  </span>
                  <div className="pt-1">
                    <h3 className="font-semibold text-lg mb-2 text-gray-900">
                      {item.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* D) FEATURES */}
      <section className="relative px-4 py-20 sm:py-24">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-4 text-gray-900">
              What you were never taught
            </h2>
          </Reveal>
          <Reveal delay={50}>
            <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
              The financial knowledge that should have been explained to you a long
              time ago.
            </p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: "📊", title: "Your real financial position", desc: "Net worth, HECS debt, super balance, and savings — calculated from your actual numbers and shown in one place." },
              { icon: "🎯", title: "A plan built for you", desc: "Personalised insights based on your income, debt, housing, and goals. Not a generic checklist." },
              { icon: "💬", title: "Ask anything, in plain English", desc: "Chat with Vise about your finances. It knows your situation and answers in language that actually makes sense." },
              { icon: "📚", title: "HECS explained, finally", desc: "How much you owe, when you'll pay it off, what indexation costs you every June — clearly laid out." },
              { icon: "💰", title: "Goals with a real path", desc: "Set a goal — home deposit, rainy day fund, clearing HECS — and get a month-by-month plan based on your actual surplus." },
              { icon: "📰", title: "News that's actually relevant", desc: "Financial news filtered for your situation. Your super fund, your HECS, your goals — not general market noise." },
            ].map((item, i) => (
              <Reveal key={item.title} delay={i * 80}>
                <div className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200">
                  <div className="text-2xl mb-2" aria-hidden>{item.icon}</div>
                  <h3 className="font-semibold text-gray-900 mb-1.5">{item.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* E) APP PREVIEW */}
      <section className="relative px-4 py-20 sm:py-24 bg-white/40 border-y border-gray-200/80">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-4 text-gray-900">
              Your financial position, finally clear
            </h2>
          </Reveal>
          <Reveal delay={50}>
            <p className="text-center text-gray-600 mb-16 max-w-lg mx-auto">
              See what Vise surfaces from your profile — in seconds.
            </p>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8 items-end justify-items-center">
            {/* Phone: Dashboard */}
            <Reveal delay={100}>
              <div className="w-full max-w-[200px] transform sm:-rotate-3 transition-all duration-500 hover:rotate-0 hover:scale-105">
                <div className="text-center text-sm font-medium text-gray-500 mb-3">
                  Dashboard
                </div>
                <div className="rounded-[2rem] border-2 border-gray-200 bg-white shadow-2xl overflow-hidden ring-1 ring-black/5">
                <div className="h-6 bg-white border-b border-gray-100 flex items-center justify-center">
                  <span className="text-[10px] font-semibold text-gray-400">
                    9:41
                  </span>
                </div>
                <div className="p-2 bg-slate-50 space-y-2 min-h-[280px]">
                  <div>
                    <div className="text-xs font-bold text-gray-900">
                      Good morning, Alex 👋
                    </div>
                    <div className="text-[10px] text-gray-500">
                      Here&apos;s what matters for you
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="rounded-xl bg-white border border-gray-200 p-2">
                      <div className="text-[10px] text-gray-500">Net Worth</div>
                      <div className="text-sm font-bold text-emerald-600">
                        $24,500
                      </div>
                    </div>
                    <div className="rounded-xl bg-white border border-gray-200 p-2">
                      <div className="text-[10px] text-gray-500">HECS Debt</div>
                      <div className="text-sm font-bold">$34,200</div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-2">
                    <div className="text-lg font-bold text-emerald-700">
                      $1,240
                    </div>
                    <div className="text-[10px] text-gray-500">
                      Est. Monthly Surplus
                    </div>
                  </div>
                  <div className="rounded-xl bg-[var(--primary)] text-white p-2 flex items-center justify-between">
                    <span className="text-[10px] font-medium">
                      Vise found 9 insights
                    </span>
                    <span className="text-[10px]">→</span>
                  </div>
                </div>
                </div>
              </div>
            </Reveal>

            {/* Phone: Insights — center, emphasized */}
            <Reveal delay={150}>
              <div className="w-full max-w-[220px] relative sm:scale-105">
              <div
                className="absolute -inset-3 bg-indigo-100/50 rounded-3xl blur-xl"
                aria-hidden
              />
              <div className="relative">
                <div className="text-center text-sm font-medium text-gray-500 mb-3">
                  Insights
                </div>
                <div className="rounded-[2rem] border-2 border-gray-200 bg-white shadow-2xl overflow-hidden ring-2 ring-[var(--primary)]/10">
                  <div className="h-6 bg-white border-b border-gray-100 flex items-center justify-center">
                    <span className="text-[10px] font-semibold text-gray-400">
                      9:41
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 space-y-2 min-h-[280px]">
                    <div>
                      <div className="text-xs font-bold text-gray-900">
                        Your Financial Plan
                      </div>
                      <div className="text-[10px] text-gray-500">
                        Personalised for you
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-800 p-2">
                      <div className="text-[9px] text-slate-400 uppercase tracking-wide">
                        Your situation
                      </div>
                      <div className="text-[11px] font-bold text-white leading-tight">
                        HECS indexation hits June 1 — act before then to save
                      </div>
                      <span className="text-lg">📚</span>
                    </div>
                    <div className="rounded-xl border-l-2 border-l-amber-500 bg-white border border-gray-200 p-2">
                      <div className="text-[10px] font-bold">
                        Super fund fees matter
                      </div>
                      <div className="text-[9px] text-gray-500">
                        Compare performance
                      </div>
                    </div>
                    <div className="rounded-xl border-l-2 border-l-blue-500 bg-white border border-gray-200 p-2">
                      <div className="text-[10px] font-bold">
                        Emergency fund: 3–6 mo
                      </div>
                      <div className="text-[9px] text-gray-500">
                        Aim for expenses coverage
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            </Reveal>

            {/* Phone: Chat */}
            <Reveal delay={200}>
            <div className="w-full max-w-[200px] transform sm:rotate-3 transition-all duration-500 hover:rotate-0 hover:scale-105">
              <div className="text-center text-sm font-medium text-gray-500 mb-3">
                Ask Vise
              </div>
              <div className="rounded-[2rem] border-2 border-gray-200 bg-white shadow-2xl overflow-hidden ring-1 ring-black/5">
                <div className="h-6 bg-white border-b border-gray-100 flex items-center justify-center">
                  <span className="text-[10px] font-semibold text-gray-400">
                    9:41
                  </span>
                </div>
                <div className="p-2 bg-slate-50 space-y-2 min-h-[280px]">
                  <div>
                    <div className="text-xs font-bold text-gray-900">
                      Ask Vise
                    </div>
                    <div className="text-[10px] text-gray-500">
                      Understand your finances
                    </div>
                  </div>
                  <div className="flex gap-1 overflow-x-auto">
                    <span className="flex-shrink-0 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[9px]">
                      HECS indexation?
                    </span>
                    <span className="flex-shrink-0 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[9px]">
                      Super fees?
                    </span>
                  </div>
                  <div className="rounded-xl bg-white border border-gray-200 p-2">
                    <p className="text-[10px] text-gray-700 leading-relaxed">
                      Hi! I&apos;m Vise. Ask me anything about your finances —
                      HECS, super, tax…
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--primary)] text-white p-2 ml-4">
                    <p className="text-[10px]">
                      How does HECS indexation work?
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-100 p-2 flex gap-2">
                    <span className="flex-1 text-[10px] text-gray-400">
                      Ask a question…
                    </span>
                    <span className="w-6 h-6 rounded-lg bg-[var(--primary)]" />
                  </div>
                </div>
              </div>
            </div>
            </Reveal>
          </div>
          <Reveal delay={100}>
          <div className="flex justify-center mt-14">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-[var(--primary)] via-indigo-500 to-[#5856D6] hover:shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            >
              See it for yourself →
            </Link>
          </div>
          </Reveal>
        </div>
      </section>

      {/* F) WAITLIST SIGNUP */}
      <section id={SIGNUP_ID} className="relative px-4 py-24 sm:py-32">
        <Reveal>
          <div className="max-w-lg mx-auto">
            <div className="relative rounded-2xl border border-gray-200 bg-white p-8 sm:p-10 shadow-lg text-center">
              <div className="relative">
                <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-gray-900">
                  Get early access
                </h2>
                <p className="text-gray-600 mb-8">
                  Vise is in beta. Join the waitlist and be among the first to
                  understand your financial position clearly.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="absolute opacity-0 pointer-events-none h-0 w-0"
                    aria-hidden
                  />
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    disabled={status === "loading" || status === "success"}
                    className="w-full px-5 py-4 rounded-xl border border-gray-200 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-base"
                    autoComplete="email"
                    required
                  />
                  <button
                    type="submit"
                    disabled={status === "loading" || status === "success"}
                    className="group relative w-full px-6 py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--primary)] via-indigo-500 to-[#5856D6] disabled:opacity-70 active:scale-[0.98] hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 overflow-hidden"
                  >
                    <span className="relative z-10">
                      {status === "loading"
                        ? "Joining…"
                        : status === "success"
                          ? "You're on the list ✓"
                          : "Join waitlist"}
                    </span>
                    {status !== "loading" && status !== "success" && (
                      <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    )}
                  </button>
                </form>
                {errorMessage && (
                  <p className="text-sm text-red-600 mt-2">{errorMessage}</p>
                )}
                {status === "success" && !honeypot && (
                  <p className="text-sm text-emerald-600 font-medium mt-2">
                    Thanks! We&apos;ll be in touch.
                  </p>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="relative px-4 py-10 text-center border-t border-gray-200 bg-gray-50">
        <p className="font-semibold text-gray-700">
          Vise — the financial knowledge you were never given.
        </p>
        <p className="text-xs text-gray-500 mt-2 max-w-xl mx-auto">
          Educational only. Not personal financial advice. Always consult a
          licensed financial advisor for decisions specific to your situation.
        </p>
      </footer>
    </div>
  );
}
