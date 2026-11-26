import Link from "next/link";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { CATEGORIES } from "@/lib/categories";
import { getGlyph } from "@/lib/glyphs";
import { getToolHref } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { SearchableTool } from "@/types";

export function ToolCard({ tool, label, className }: { tool: SearchableTool; label?: string; className?: string }) {
  return (
    // The title link is stretched over the card, so the pin button stays a separate control.
    <div className={cn("qc-card group relative flex min-h-36 flex-col gap-3 rounded-2xl p-4.5", className)}>
      <div className="flex items-start justify-between gap-2">
        <span className="qc-tile size-11 text-[13px]" aria-hidden="true">
          {getGlyph(tool.slug, tool.name)}
        </span>
        <FavoriteButton toolSlug={tool.slug} toolType={tool.type} className="relative z-10 -mt-1.5 -mr-1.5 size-10" />
      </div>
      <div className="flex-1">
        <h3 className="leading-tight font-semibold">
          <Link href={getToolHref(tool)} className="after:absolute after:inset-0 after:rounded-2xl">
            {tool.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{tool.shortDescription}</p>
      </div>
      <div className="flex items-center gap-2 text-xs text-subtle">
        <span>{label ?? CATEGORIES[tool.category].name}</span>
        {tool.isNew && (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
            New
          </span>
        )}
        {tool.isPopular && (
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
            Popular
          </span>
        )}
      </div>
    </div>
  );
}
