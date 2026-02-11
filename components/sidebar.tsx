"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Newspaper,
  MessageCircle,
  Flag,
  BarChart3,
  Settings,
} from "lucide-react";

const navItems = [
  { href: "/feed", icon: Newspaper, label: "Feed" },
  { href: "/connect", icon: MessageCircle, label: "Connect" },
  { href: "/rally", icon: Flag, label: "Rally" },
  { href: "/stats", icon: BarChart3, label: "Stats" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col items-center w-[72px] h-screen bg-sidebar fixed left-0 top-0 z-40 py-8">
        <Link href="/feed" className="mb-10">
          <span className="font-[family-name:var(--font-serif)] text-xl text-foreground">
            M
          </span>
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] transition-all duration-200",
                  "text-muted-foreground hover:text-foreground hover:bg-sidebar-active",
                  isActive && "bg-sidebar-active text-foreground"
                )}
                title={item.label}
              >
                <item.icon size={20} strokeWidth={1.5} />
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-sidebar border-t border-border/40 px-2 py-1 flex justify-around">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2 px-3 rounded-[var(--radius-md)] transition-all",
                "text-muted-foreground",
                isActive && "text-foreground"
              )}
            >
              <item.icon size={20} strokeWidth={1.5} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
