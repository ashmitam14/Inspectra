"use client";

import React from "react";
import { ShieldCheck, Bell, ChevronDown, Menu, X } from "lucide-react";
import clsx from "clsx";

export type NavSection =
  | "evidence_desk"
  | "case_history"
  | "reports"
  | "settings"
  | "help";

interface TopNavBarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  investigatorName: string;
  isSampleData?: boolean;
  onAlertClick?: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; hasCaret?: boolean }[] = [
  { id: "evidence_desk", label: "Evidence" },
  { id: "case_history", label: "Case History" },
  { id: "reports", label: "Reports" },
  { id: "settings", label: "Settings", hasCaret: true },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function TopNavBar({
  activeSection,
  onSelectSection,
  investigatorName,
  onAlertClick,
  mobileOpen,
  onToggleMobile,
  onCloseMobile,
}: TopNavBarProps) {
  const initials = getInitials(investigatorName) || "AM";

  return (
    <header className="sticky top-0 z-40 bg-[#13294B] text-white shadow-sm no-print">
      <div className="mx-auto flex h-[52px] max-w-[1440px] items-center justify-between gap-4 px-4 md:px-5">
        {/* Left: Inspectra logo + primary nav */}
        <div className="flex items-center gap-6 min-w-0">
          <button
            type="button"
            onClick={() => onSelectSection("evidence_desk")}
            className="flex items-center gap-2 text-white whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="h-5 w-5 text-white" strokeWidth={2.2} />
            <span className="text-[17px] font-bold tracking-tight">
              Inspectra
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={clsx(
                    "inline-flex items-center gap-1 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-[#31558B] text-white shadow-inner"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span>{item.label}</span>
                  {item.hasCaret && (
                    <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Notification bell + initials avatar + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            aria-label="View alerts"
            onClick={onAlertClick}
            className="relative rounded-full p-1.5 text-white/90 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Bell className="h-4.5 w-4.5" />
            <span
              className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#EF4444]"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onSelectSection("settings")}
            title={investigatorName}
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/10 text-[12px] font-semibold tracking-wide text-white hover:bg-white/20 transition-colors"
          >
            {initials}
          </button>

          <button
            type="button"
            onClick={onToggleMobile}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden rounded p-1.5 text-white/90 hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown nav */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/15 bg-[#102341] px-4 py-2 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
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
                  "block w-full rounded px-3 py-2 text-left text-[13.5px]",
                  isActive
                    ? "bg-[#31558B] font-semibold text-white"
                    : "text-white/85 hover:bg-white/10"
                )}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onSelectSection("help");
              onCloseMobile();
            }}
            className="block w-full rounded px-3 py-2 text-left text-[13.5px] text-white/85 hover:bg-white/10"
          >
            Help
          </button>
        </nav>
      )}
    </header>
  );
}
