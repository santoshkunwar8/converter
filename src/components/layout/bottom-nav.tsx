"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Calculator, File, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Ask", icon: Search, active: (p: string) => p === "/" },
  { href: "/calculators", label: "Calculators", icon: Calculator, active: (p: string) => p.startsWith("/calculators") },
  {
    href: "/converters",
    label: "Converters",
    icon: ArrowLeftRight,
    active: (p: string) => p.startsWith("/converters") && p !== "/converters/files",
  },
  { href: "/converters/files", label: "Files", icon: File, active: (p: string) => p === "/converters/files" },
];

/** Thumb-reach navigation for phones. */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-3 bottom-3 z-40 grid h-16 grid-cols-4 rounded-2xl border border-input bg-popover/95 text-[11px] font-medium shadow-soft-lg backdrop-blur md:hidden"
    >
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active(pathname) ? "page" : undefined}
          className={cn(
            "flex flex-col items-center justify-center gap-1",
            item.active(pathname) ? "text-primary" : "text-muted-foreground",
          )}
        >
          <item.icon className="size-5" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
