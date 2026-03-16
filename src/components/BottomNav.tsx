"use client";

import { Home, Sparkles, Target, Newspaper, MessageCircle } from "lucide-react";

type Tab = "home" | "insights" | "goals" | "news" | "chat";

export default function BottomNav({
  active,
  onNavigate,
}: {
  active: Tab;
  onNavigate: (tab: Tab) => void;
}) {
  const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "insights", label: "Insights", icon: Sparkles },
    { id: "goals", label: "Goals", icon: Target },
    { id: "news", label: "News", icon: Newspaper },
    { id: "chat", label: "Chat", icon: MessageCircle },
  ];

  return (
    <nav className="flex flex-shrink-0 items-center justify-around bg-white border-t border-[var(--border)] py-2 px-1">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onNavigate(tab.id)}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg transition-colors ${
              isActive
                ? "text-[var(--primary)]"
                : "text-[var(--muted)] hover:text-slate-600"
            }`}
          >
            <Icon
              size={18}
              strokeWidth={isActive ? 2.5 : 2}
              className={isActive ? "" : "opacity-80"}
            />
            <span className="text-[9px] font-medium">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
