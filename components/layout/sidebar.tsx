"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton,
  useUser,
} from "@clerk/nextjs";
import {
  Layers,
  BarChart2,
  Cpu,
  Plus,
  Sun,
  Moon,
  PanelLeftClose,
  MessageSquareDashed,
  MessageSquare,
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
  readonly turnCount: number;
}

interface GroupedThreadsData {
  readonly today: readonly ThreadItem[];
  readonly thisWeek: readonly ThreadItem[];
  readonly earlier: readonly ThreadItem[];
}

export function Sidebar({ isOpen, onToggle, theme, onToggleTheme }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn } = useUser();

  const [threads, setThreads] = useState<GroupedThreadsData>({
    today: [],
    thisWeek: [],
    earlier: [],
  });

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.username ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "Signed In";
  const displayEmail = user?.primaryEmailAddress?.emailAddress || "";

  useEffect(() => {
    if (isSignedIn) {
      async function loadUserThreads() {
        try {
          const res = await fetch("/api/threads", { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            if (data.threads) {
              setThreads(data.threads);
            }
          }
        } catch {
          // Non-fatal
        }
      }

      loadUserThreads();

      const handleUpdate = () => {
        loadUserThreads();
      };

      window.addEventListener("arena:thread-updated", handleUpdate);
      window.addEventListener("focus", handleUpdate);

      return () => {
        window.removeEventListener("arena:thread-updated", handleUpdate);
        window.removeEventListener("focus", handleUpdate);
      };
    }
  }, [isSignedIn, pathname]);

  const navItems = [
    { label: "Arena", href: "/", icon: Layers },
    { label: "Leaderboard", href: "/leaderboard", icon: BarChart2 },
    { label: "Models", href: "/models", icon: Cpu },
  ] as const;

  const hasAnyThreads =
    threads.today.length > 0 ||
    threads.thisWeek.length > 0 ||
    threads.earlier.length > 0;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-surface transition-all duration-200 ease-in-out lg:static shrink-0 overflow-hidden",
          isOpen
            ? "w-64 translate-x-0 opacity-100"
            : "w-0 -translate-x-full lg:translate-x-0 opacity-0 border-r-0 pointer-events-none"
        )}
      >
        <div className="w-64 flex flex-col h-full flex-1 min-h-0">
          {/* Header / Brand */}
          <div className="flex h-14 items-center justify-between px-5 pt-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-7 w-7 items-center justify-center rounded-full overflow-hidden bg-surface-elevated border border-border shrink-0 shadow-2xs">
                <Image
                  src="/logo.svg"
                  alt="LLM Realm Logo"
                  width={24}
                  height={24}
                  className="h-5 w-5 object-contain"
                />
              </div>
              <span className="font-editorial text-lg font-medium text-foreground tracking-tight group-hover:opacity-80 transition-opacity">
                LLM Realm
              </span>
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

          {/* Primary Navigation with Subtle Tinge */}
          <div className="px-3 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-xs transition-colors",
                    isActive
                      ? "bg-surface-hover text-foreground font-semibold shadow-2xs"
                      : "text-foreground-muted hover:bg-surface-hover/60 hover:text-foreground font-normal"
                  )}
                >
                  <Icon className={cn("h-4 w-4 stroke-[1.75]", isActive ? "text-foreground" : "text-foreground-muted")} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Threads Section */}
          <div className="flex flex-1 flex-col overflow-hidden px-3 pt-3">
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="text-[11px] font-semibold tracking-wider uppercase text-foreground-muted/90">
                YOUR THREADS
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-5 px-1.5 text-[11px] text-foreground-muted hover:text-foreground hover:bg-surface-hover flex items-center gap-1 font-medium cursor-pointer"
                onClick={() => {
                  router.push("/");
                }}
              >
                <Plus className="h-3 w-3" />
                <span>New</span>
              </Button>
            </div>

            {/* Dynamic Thread Container */}
            <div className="flex-1 overflow-y-auto px-1 space-y-3 text-xs">
              <SignedOut>
                <div className="flex flex-col items-center justify-center p-4 text-center space-y-2.5 rounded-xl border border-dashed border-border/80 bg-surface-elevated/40 my-auto">
                  <MessageSquareDashed className="h-5 w-5 text-foreground-muted/60" />
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-foreground">
                      Sign in to see threads
                    </p>
                    <p className="text-[11px] text-foreground-muted leading-relaxed">
                      Your multi-model chats and saved arenas will appear here.
                    </p>
                  </div>
                  <SignInButton mode="modal">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-3 rounded-full border-border hover:bg-surface-hover text-foreground font-medium"
                    >
                      Sign In
                    </Button>
                  </SignInButton>
                </div>
              </SignedOut>

              <SignedIn>
                {!hasAnyThreads ? (
                  <div className="flex flex-col items-center justify-center p-4 text-center space-y-1.5 rounded-xl border border-dashed border-border/70 bg-surface-elevated/30 my-4">
                    <MessageSquare className="h-5 w-5 text-foreground-muted/60" />
                    <p className="text-xs font-medium text-foreground">
                      No chat history yet
                    </p>
                    <p className="text-[11px] text-foreground-muted leading-relaxed">
                      Send a prompt in the arena to start and save your thread history here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {threads.today.length > 0 && (
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-medium text-foreground-muted/70 px-2 block">
                          Today
                        </span>
                        {threads.today.map((t) => {
                          const isActive = pathname === `/threads/${t.id}`;
                          return (
                            <Link
                              key={t.id}
                              href={`/threads/${t.id}`}
                              className={cn(
                                "w-full text-left rounded-lg px-2.5 py-1.5 transition-colors flex items-center justify-between gap-2 group",
                                isActive
                                  ? "bg-surface-hover text-foreground font-medium"
                                  : "text-foreground-muted hover:bg-surface-hover/60 hover:text-foreground"
                              )}
                            >
                              <span className="truncate text-xs">{t.title}</span>
                              <span className="text-[10px] text-foreground-muted/60 shrink-0 font-mono">
                                {t.turnCount}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    {threads.thisWeek.length > 0 && (
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-medium text-foreground-muted/70 px-2 block">
                          This week
                        </span>
                        {threads.thisWeek.map((t) => {
                          const isActive = pathname === `/threads/${t.id}`;
                          return (
                            <Link
                              key={t.id}
                              href={`/threads/${t.id}`}
                              className={cn(
                                "w-full text-left rounded-lg px-2.5 py-1.5 transition-colors flex items-center justify-between gap-2 group",
                                isActive
                                  ? "bg-surface-hover text-foreground font-medium"
                                  : "text-foreground-muted hover:bg-surface-hover/60 hover:text-foreground"
                              )}
                            >
                              <span className="truncate text-xs">{t.title}</span>
                              <span className="text-[10px] text-foreground-muted/60 shrink-0 font-mono">
                                {t.turnCount}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    {threads.earlier.length > 0 && (
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-medium text-foreground-muted/70 px-2 block">
                          Earlier
                        </span>
                        {threads.earlier.map((t) => {
                          const isActive = pathname === `/threads/${t.id}`;
                          return (
                            <Link
                              key={t.id}
                              href={`/threads/${t.id}`}
                              className={cn(
                                "w-full text-left rounded-lg px-2.5 py-1.5 transition-colors flex items-center justify-between gap-2 group",
                                isActive
                                  ? "bg-surface-hover text-foreground font-medium"
                                  : "text-foreground-muted hover:bg-surface-hover/60 hover:text-foreground"
                              )}
                            >
                              <span className="truncate text-xs">{t.title}</span>
                              <span className="text-[10px] text-foreground-muted/60 shrink-0 font-mono">
                                {t.turnCount}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </SignedIn>
            </div>
          </div>

          {/* Bottom User Profile & Theme Controls */}
          <div className="border-t border-border/80 p-3 bg-surface flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <SignedIn>
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <UserButton
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        userButtonAvatarBox: "h-7 w-7",
                      },
                    }}
                  />
                  <div className="flex flex-col truncate min-w-0 flex-1">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {displayName}
                    </span>
                    {displayEmail && (
                      <span className="truncate text-[10px] text-foreground-muted">
                        {displayEmail}
                      </span>
                    )}
                  </div>
                </div>
              </SignedIn>
              <SignedOut>
                <SignInButton mode="modal">
                  <Button variant="outline" size="sm" className="h-7 text-xs px-2.5 font-medium border-border hover:bg-surface-hover text-foreground">
                    Sign In
                  </Button>
                </SignInButton>
              </SignedOut>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-foreground-muted hover:bg-surface-hover hover:text-foreground transition-colors shrink-0 shadow-2xs"
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}