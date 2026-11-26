import { ArrowRight, Check } from "lucide-react";
import { QuickAsk } from "@/components/home/quick-ask";
import type { SearchableTool } from "@/types";

const CARD = "qc-float absolute hidden w-56 rounded-2xl border border-input bg-popover p-4 shadow-soft-lg min-[1340px]:block";
const MONO = "font-mono text-[11px] text-subtle";

export function Hero({ tools }: { tools: SearchableTool[] }) {
  const toolCount = Math.floor(tools.length / 5) * 5;

  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="qc-dots absolute inset-0" />

      {/* Decorative examples of what the tools do. */}
      <div aria-hidden="true">
        <div className={`${CARD} top-36 left-[calc(50%-650px)] -rotate-4`}>
          <div className="qc-checker flex h-24 items-end justify-center overflow-hidden rounded-lg">
            <Silhouette className="h-22 w-21 text-[#8fa6e8]" />
          </div>
          <div className="mt-2.5 flex justify-between text-xs">
            <span className="font-mono text-muted-foreground">portrait.png</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-300">BG removed</span>
          </div>
        </div>
        <div className={`${CARD} top-[400px] left-[calc(50%-610px)] rotate-3 [animation-delay:-1.5s]`}>
          <p className={MONO}>IMG_2041.HEIC</p>
          <div className="mt-2 flex items-center gap-2 font-mono text-[13px]">
            <span className="rounded-lg bg-secondary px-2.5 py-1.5">HEIC</span>
            <ArrowRight className="size-4 text-primary" />
            <span className="rounded-lg border border-primary px-2.5 py-1.5 text-soft-accent">JPG</span>
          </div>
        </div>
        <div className={`${CARD} top-36 right-[calc(50%-650px)] rotate-4 [animation-delay:-3s]`}>
          <p className={`${MONO} flex justify-between`}>
            report.pdf <span className="text-emerald-600 dark:text-emerald-300">−74%</span>
          </p>
          <div className="mt-2.5 space-y-1.5 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2 flex-1 rounded-full bg-input" />
              4.2 MB
            </div>
            <div className="flex items-center gap-2">
              <span className="flex flex-1">
                <span className="h-2 w-1/4 rounded-full bg-primary" />
              </span>
              1.1 MB
            </div>
          </div>
        </div>
        <div className={`${CARD} top-[380px] right-[calc(50%-620px)] -rotate-3 [animation-delay:-4.5s]`}>
          <p className={MONO}>3 IMAGES → 1 PDF</p>
          <div className="mt-2.5 flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-11 w-8 rounded-md bg-input" />
            ))}
            <ArrowRight className="size-4 text-primary" />
            <span className="flex h-13 w-10 items-end justify-center rounded-md border border-primary pb-1 font-mono text-[9px] text-soft-accent">
              PDF
            </span>
          </div>
        </div>
      </div>

      <section className="relative mx-auto flex max-w-[820px] flex-col items-center gap-5 px-4 pt-14 pb-14 text-center sm:px-6 sm:pt-24 sm:pb-18">
        <ul className="flex flex-wrap justify-center gap-2 text-[13.5px] font-medium">
          {["Free", "No sign-up", `${toolCount}+ tools`].map((badge) => (
            <li key={badge} className="flex h-8.5 items-center gap-1.5 rounded-full border border-input bg-popover px-3.5">
              <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
              {badge}
            </li>
          ))}
        </ul>
        <h1 className="text-[clamp(38px,6.4vw,84px)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance">
          Free tools that work <span className="text-primary sm:block">in your browser.</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">No sign-up. Fast and simple.</p>
        <QuickAsk tools={tools} />
      </section>
    </div>
  );
}

export function Silhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 100" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="42" cy="30" r="20" />
      <path d="M4 100c0-26 17-42 38-42s38 16 38 42z" />
    </svg>
  );
}
