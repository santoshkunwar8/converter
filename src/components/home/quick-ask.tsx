"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Copy, Search, X } from "lucide-react";
import { getGlyph } from "@/lib/glyphs";
import { quickAnswer } from "@/lib/quick-answer";
import { getToolHref } from "@/lib/routes";
import type { SearchableTool } from "@/types";

const EXAMPLES = ["5 km to mi", "20% off 4500", "98.6 f to c", "15% of 2400", "1.5 tb to gb", "emi"];

/** The hero's one-line bar: answers sums and conversions, otherwise finds tools. */
export function QuickAsk({ tools }: { tools: SearchableTool[] }) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  const answer = quickAnswer(query);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches =
    answer || !words.length
      ? []
      : tools
          .filter((tool) => {
            const text = `${tool.name} ${tool.shortDescription} ${tool.keywords.join(" ")}`.toLowerCase();
            return words.every((word) => text.includes(word));
          })
          .slice(0, 5);

  function ask(value: string) {
    setQuery(value);
    setCopied(false);
  }

  return (
    <>
      <div className="mt-4 w-full overflow-hidden rounded-2xl border border-input bg-popover text-left shadow-soft-lg focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/20">
        <div className="flex h-16 items-center gap-3 pr-3 pl-5">
          <Search className="size-5 shrink-0 text-subtle" aria-hidden="true" />
          <input
            aria-label="Ask QuickConvo"
            value={query}
            onChange={(e) => ask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              const href = answer?.href ?? (matches[0] && getToolHref(matches[0]));
              if (href) router.push(href);
            }}
            enterKeyHint="go"
            placeholder="Try “5 km to mi” or “EMI”"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-base outline-none sm:text-xl"
          />
          {query && (
            <button
              type="button"
              onClick={() => ask("")}
              aria-label="Clear"
              className="flex size-11 items-center justify-center rounded-lg text-subtle hover:bg-muted"
            >
              <X className="size-4.5" />
            </button>
          )}
        </div>

        <div aria-live="polite">
          {answer && (
            <div className="flex flex-wrap items-center gap-4 border-t border-border bg-background p-5">
              <div className="min-w-0 flex-[1_1_260px]">
                <p className="font-mono text-xs text-muted-foreground">{answer.from} =</p>
                <p className="font-heading text-4xl font-semibold break-words">{answer.to}</p>
                <p className="text-sm text-muted-foreground">{answer.note}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(answer.to).then(() => setCopied(true), () => {})}
                  className="flex h-11 items-center gap-2 rounded-xl border border-input bg-popover px-4 text-sm font-medium hover:bg-muted"
                >
                  <Copy className="size-4" />
                  {copied ? "Copied" : "Copy"}
                </button>
                <Link
                  href={answer.href}
                  className="flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:brightness-110"
                >
                  Open {answer.tool}
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          )}

          {matches.length > 0 && (
            <ul className="border-t border-border p-2">
              {matches.map((tool) => (
                <li key={`${tool.type}-${tool.slug}`}>
                  <Link href={getToolHref(tool)} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-muted">
                    <span className="qc-tile size-10 text-xs">{getGlyph(tool.slug, tool.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{tool.name}</span>
                      <span className="block truncate text-sm text-muted-foreground">{tool.shortDescription}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {!answer && words.length > 0 && matches.length === 0 && (
            <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
              No exact answer yet — try a format like “10 lb to kg” or “15% of 2400”.
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="mr-1 text-sm text-subtle">Try</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => ask(example)}
            className="h-9 rounded-full border border-input bg-popover px-3.5 font-mono text-[13px] text-muted-foreground hover:text-foreground"
          >
            {example}
          </button>
        ))}
      </div>
    </>
  );
}
