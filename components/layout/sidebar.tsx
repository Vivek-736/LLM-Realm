"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Swords,
  Trophy,
  Cpu,
  Plus,
  MessageSquare,
  Sun,
  Moon,
  User,
  PanelLeftClose,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

interface ThreadItem {
  readonly id: string;
  readonly title: string;
  readonly createdAt: string;
}

const DEMO_THREADS: readonly ThreadItem[] = [
  { id: "thread-1", title: "Throughput calculation algorithm", createdAt: "Just now" },
  { id: "thread-2", title: "Python vs Rust async benchmarks", createdAt: "2 hours ago" },
  { id: "thread-3", title: "Explain quantum annealing simply", createdAt: "Yesterday" },
  { id: "thread-4", title: "PostgreSQL index optimization", createdAt: "3 days ago" },
];

export function Sidebar({ isOpen, onToggle, theme, onToggleTheme }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { label: "Arena", href: "/", icon: Swords },
    { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
    { label: "Models", href: "/models", icon: Cpu },
  ] as const;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 ease-in-out lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header / Brand */}
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight group">
            <div className="flex h-8 w-8 items-center justify-center rounded-full overflow-hidden bg-white border border-border shrink-0 shadow-xs">
              <Image
                src="/logo.svg"
                alt="LLM Realm Logo"
                width={28}
                height={28}
                className="h-6 w-6 object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold uppercase tracking-wider text-foreground group-hover:text-accent transition-colors">
                LLM Realm
              </span>
              <span className="text-[10px] text-foreground-muted">Intelligence Juxtaposed</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onToggle}
            className="rounded p-1 text-foreground-muted hover:bg-surface-hover hover:text-foreground lg:hidden"
            aria-label="Close sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Primary Navigation */}
        <div className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-accent/15 text-accent font-semibold border border-accent/25"
                    : "text-foreground-muted hover:bg-surface-hover hover:text-foreground"
                )}
              >
                <Icon className={cn("h-4 w-4", isActive ? "text-accent" : "text-foreground-muted")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <div className="mx-3 border-t border-border" />

        {/* Threads Section */}
        <div className="flex flex-1 flex-col overflow-hidden px-3 pt-4">
          <div className="flex items-center justify-between px-1 pb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
              Your Threads
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-[11px] text-accent hover:bg-accent/10 hover:text-accent flex items-center gap-1 font-semibold"
              onClick={() => {
                window.location.href = "/";
              }}
            >
              <Plus className="h-3 w-3" />
              <span>New</span>
            </Button>
          </div>

          {/* Thread List */}
          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {DEMO_THREADS.map((thread, index) => {
              const isActive = index === 0;
              return (
                <button
                  key={thread.id}
                  type="button"
                  className={cn(
                    "w-full text-left rounded-md px-2.5 py-2 text-xs transition-colors flex items-start gap-2 group",
                    isActive
                      ? "bg-surface-elevated text-foreground border border-border"
                      : "text-foreground-muted hover:bg-surface-hover hover:text-foreground"
                  )}
                >
                  <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0 text-foreground-muted group-hover:text-accent" />
                  <div className="flex-1 truncate">
                    <p className="truncate font-medium">{thread.title}</p>
                    <span className="text-[10px] text-foreground-muted/70">{thread.createdAt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom User Profile & Theme Controls */}
        <div className="border-t border-border p-3 bg-surface-elevated/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5 truncate">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/20 border border-accent/40 text-accent">
              <User className="h-4 w-4" />
            </div>
            <div className="flex flex-col truncate">
              <span className="truncate text-xs font-semibold text-foreground">Free Tier Explorer</span>
              <span className="text-[10px] text-foreground-muted">3 Models Cap</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-foreground-muted hover:bg-surface-hover hover:text-accent transition-colors"
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4 text-accent" />}
          </button>
        </div>
      </aside>
    </>
  );
}