"use client";

import React from "react";
import {
  Search,
  FolderOpen,
  FileBarChart2,
  Settings,
  HelpCircle,
  User,
  ShieldCheck,
  ChevronDown,
  X,
} from "lucide-react";
import clsx from "clsx";

export type NavSection =
  | "evidence_desk"
  | "case_history"
  | "reports"
  | "settings"
  | "help";

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  investigatorName: string;
  investigatorRole: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "evidence_desk", label: "Evidence Desk", icon: Search },
  { id: "case_history", label: "Case History", icon: FolderOpen },
  { id: "reports", label: "Reports", icon: FileBarChart2 },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "help", label: "Help", icon: HelpCircle },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  investigatorName,
  investigatorRole,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const content = (
    <aside
      aria-label="Primary navigation"
      className="flex h-full w-[224px] shrink-0 flex-col bg-ink text-white select-none border-r border-[#0E182E]"
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/25 bg-white/5">
            <ShieldCheck className="h-5 w-5 text-white" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <div className="text-[14px] font-semibold tracking-tight text-white">
              SafeClaim
            </div>
            <div className="text-[12px] font-medium text-white/75">
              Investigator
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? "page" : undefined}
              className={clsx(
                "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors",
                isActive
                  ? "bg-accent-green text-white"
                  : "text-white/75 hover:bg-white/8 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Investigator profile */}
      <div className="border-t border-white/10 px-3 py-3.5">
        <button
          type="button"
          onClick={() => {
            onSelectSection("settings");
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-2 text-left hover:bg-white/10 transition-colors"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
            <User className="h-4 w-4 text-white/90" />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[11px] text-white/60">
              Investigator
            </div>
            <div className="truncate text-[12.5px] font-semibold text-white">
              {investigatorName}
            </div>
            <div className="sr-only">{investigatorRole}</div>
          </div>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/50" />
        </button>
        <div className="mt-2.5 px-1 flex items-center justify-between text-[11px] text-white/45 font-mono">
          <span>v1.0.0</span>
          <span>Desk Mode</span>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 no-print">
        {content}
      </div>

      {/* Tablet/mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
