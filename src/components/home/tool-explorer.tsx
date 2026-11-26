"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { ToolCard } from "@/components/shared/tool-card";
import { useFavorites } from "@/hooks/use-favorites";
import { useRecent } from "@/hooks/use-recent";
import { getGlyph } from "@/lib/glyphs";
import { getToolHref } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { SearchableTool } from "@/types";

export type ExplorerTool = SearchableTool & { group: string };

/** The visitor's pinned tools. */
export function Shelf({ tools }: { tools: ExplorerTool[] }) {
  const { favorites } = useFavorites();
  const pinned = favorites
    .map((f) => tools.find((t) => t.type === f.toolType && t.slug === f.toolSlug))
    .filter((t): t is ExplorerTool => Boolean(t));
  const { recent } = useRecent();
  const recentTools = recent
    .map((r) => tools.find((t) => t.type === r.toolType && t.slug === r.toolSlug))
    .filter((t): t is ExplorerTool => Boolean(t))
    .slice(0, 6);

  return (
    <section aria-labelledby="shelf-heading" className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="shelf-heading" className="text-2xl font-semibold">
          Your shelf
        </h2>
        <p className="text-sm text-muted-foreground">
          Tap <Heart className="inline size-3.5" aria-label="the heart" /> on any tool to pin it here.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
        {pinned.map((tool) => (
          <Link
            key={`${tool.type}-${tool.slug}`}
            href={getToolHref(tool)}
            className="qc-card flex h-15 min-w-0 items-center gap-3 rounded-2xl pr-4 pl-2.5 font-medium"
          >
            <span className="qc-tile size-10 text-xs">{getGlyph(tool.slug, tool.name)}</span>
            <span className="truncate text-sm">{tool.name}</span>
          </Link>
        ))}
        {pinned.length === 0 && (
          <p className="col-span-2 flex h-14 items-center rounded-2xl border border-dashed border-input px-5 text-sm text-subtle">
            Nothing pinned yet
          </p>
        )}
      </div>

      {recentTools.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2.5 text-sm font-semibold text-muted-foreground">Recently used</h3>
          <ul className="flex flex-wrap gap-2">
            {recentTools.map((tool) => (
              <li key={`${tool.type}-${tool.slug}`}>
                <Link
                  href={getToolHref(tool)}
                  className="flex h-10 items-center rounded-full border border-input bg-popover px-4 text-sm font-medium hover:bg-muted"
                >
                  {tool.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function ToolExplorer({ tools, groups }: { tools: ExplorerTool[]; groups: string[] }) {
  const [group, setGroup] = useState("All");
  const shown = group === "All" ? tools : tools.filter((t) => t.group === group);

  return (
    <section id="tools" aria-labelledby="all-heading" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="all-heading" className="text-2xl font-semibold">
          All tools
        </h2>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {shown.length} {shown.length === 1 ? "tool" : "tools"}
        </p>
      </div>
      <div role="group" aria-label="Filter tools" className="mb-5 flex gap-1.5 overflow-x-auto pb-1.5">
        {["All", ...groups].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={group === name}
            onClick={() => setGroup(name)}
            className={cn(
              "h-10 shrink-0 rounded-full border px-4 text-sm font-medium",
              group === name
                ? "border-foreground bg-foreground text-background"
                : "border-input bg-popover text-muted-foreground hover:text-foreground",
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((tool) => (
          <ToolCard key={`${tool.type}-${tool.slug}`} tool={tool} label={tool.group} />
        ))}
      </div>
    </section>
  );
}
