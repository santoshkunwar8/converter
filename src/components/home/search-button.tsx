"use client";

import { useCommandPalette } from "@/hooks/use-command-palette";

export function SearchButton({ className }: { className?: string }) {
  const { setOpen } = useCommandPalette();
  return (
    <button type="button" onClick={() => setOpen(true)} className={className}>
      Start typing
      <kbd className="hidden rounded border border-current px-1.5 py-0.5 font-mono text-xs opacity-60 sm:inline">⌘K</kbd>
    </button>
  );
}
