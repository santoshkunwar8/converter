import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Silhouette } from "@/components/home/hero";
import { SearchButton } from "@/components/home/search-button";
import { getGlyph } from "@/lib/glyphs";
import type { SearchableTool } from "@/types";

const SECTION = "mx-auto max-w-[1200px] px-4 sm:px-6";
const BADGE = "rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300";

function Heading({ id, eyebrow, children }: { id: string; eyebrow: string; children: ReactNode }) {
  return (
    <div className="mb-9 max-w-2xl">
      <p className="text-[13px] font-semibold tracking-widest text-primary uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-2.5 text-[clamp(30px,4vw,48px)] leading-[1.05] font-semibold">
        {children}
      </h2>
    </div>
  );
}

export function Marquee({ tools }: { tools: SearchableTool[] }) {
  return (
    <div className="qc-marquee overflow-hidden border-y border-border bg-card/60 py-4" aria-hidden="true">
      <div className="qc-track flex w-max">
        {[...tools, ...tools].map((tool, i) => (
          <span
            key={i}
            className="mr-3 flex h-11 shrink-0 items-center gap-2.5 rounded-xl border border-border bg-card pr-4 pl-1.5 text-sm font-medium whitespace-nowrap"
          >
            <span className="qc-tile size-8 rounded-lg text-[11px]">{getGlyph(tool.slug, tool.name)}</span>
            {tool.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function FeatureCard({ href, title, text, cta, children }: { href: string; title: string; text: string; cta: string; children: ReactNode }) {
  return (
    <Link href={href} className="qc-card flex min-h-[440px] flex-col gap-6 rounded-3xl p-6 sm:col-span-2 sm:p-7">
      <div>
        <span className={BADGE}>Popular</span>
        <h3 className="mt-3 font-heading text-3xl font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-muted-foreground">{text}</p>
      </div>
      {children}
      <span className="flex h-12 items-center gap-2 self-start rounded-xl bg-primary px-5 font-semibold text-primary-foreground">
        {cta}
        <ArrowRight className="size-4" />
      </span>
    </Link>
  );
}

function SmallCard({ href, title, text, cta, children, wide }: { href: string; title: string; text: string; cta: string; children: ReactNode; wide?: boolean }) {
  return (
    <Link href={href} className={`qc-card flex min-h-[280px] flex-col justify-between gap-5 rounded-3xl p-6 ${wide ? "sm:col-span-2" : ""}`}>
      <div>
        <h3 className="font-heading text-[22px] font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </div>
      {children}
      <span className="text-sm font-semibold text-soft-accent">{cta} →</span>
    </Link>
  );
}

export function MostUsed({ calculatorCount, popular }: { calculatorCount: number; popular: string[] }) {
  return (
    <section aria-labelledby="most-used-heading" className={`${SECTION} pt-20 sm:pt-24`}>
      <Heading id="most-used-heading" eyebrow="Most used">
        Drop a file. Get it back in seconds.
      </Heading>
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <FeatureCard
          href="/converters/background-remover"
          title="Background Remover"
          text="Cut out a photo of a person and get a transparent PNG."
          cta="Remove a background"
        >
          <div className="grid min-h-56 flex-1 grid-cols-2 overflow-hidden rounded-2xl border border-input" aria-hidden="true">
            <div className="relative flex items-end justify-center bg-[#3a4f7a]">
              <Silhouette className="h-40 w-32 text-[#e8ecf5]" />
              <span className="absolute top-3 left-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">Before</span>
            </div>
            <div className="qc-checker relative flex items-end justify-center border-l-2 border-primary">
              <Silhouette className="h-40 w-32 text-[#8fa6e8]" />
              <span className="absolute top-3 right-3 rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">After</span>
            </div>
          </div>
        </FeatureCard>

        <FeatureCard
          href="/converters/file-compressor"
          title="File Compressor"
          text="Shrink images and PDFs so they're easier to email and upload."
          cta="Compress a file"
        >
          <div className="flex min-h-56 flex-1 flex-col justify-center gap-4 rounded-2xl border border-border bg-background p-5 text-[13px]" aria-hidden="true">
            <div>
              <p className="mb-2 flex justify-between gap-2 text-muted-foreground">
                <span className="truncate font-mono">vacation-photos.jpg</span>Original · 8.4 MB
              </p>
              <div className="h-3.5 rounded-full bg-input" />
            </div>
            <div>
              <p className="mb-2 flex justify-between gap-2">
                <span className="truncate font-mono">vacation-photos.jpg</span>Compressed · 1.9 MB
              </p>
              <div className="h-3.5 rounded-full bg-muted">
                <div className="h-3.5 w-[23%] rounded-full bg-primary" />
              </div>
            </div>
            <p className="flex items-baseline gap-2.5">
              <span className="font-heading text-4xl font-semibold text-emerald-600 dark:text-emerald-300">−77%</span>
              <span className="text-sm text-muted-foreground">example — results vary</span>
            </p>
          </div>
        </FeatureCard>

        <SmallCard href="/converters/image-format" title="Image Converter" text="PNG, JPG, WebP, BMP and ICO." cta="Convert an image">
          <div className="grid grid-cols-2 gap-2 text-center font-mono text-[13px]" aria-hidden="true">
            {["PNG", "JPG", "WEBP", "ICO"].map((format) => (
              <span
                key={format}
                className={`rounded-xl border bg-muted py-2.5 ${format === "JPG" ? "border-primary text-soft-accent" : "border-input"}`}
              >
                {format}
              </span>
            ))}
          </div>
        </SmallCard>

        <SmallCard href="/converters/image-to-pdf" title="Image to PDF" text="Turn photos and scans into one PDF." cta="Make a PDF">
          <div className="flex items-center justify-center gap-2" aria-hidden="true">
            <span className="flex">
              {[0, 1, 2].map((i) => (
                <span key={i} className="-ml-3 h-12 w-9 rounded-md border-2 border-card bg-input first:ml-0" />
              ))}
            </span>
            <ArrowRight className="size-5 text-primary" />
            <span className="flex h-16 w-12 items-end justify-center rounded-lg border border-primary pb-1.5 font-mono text-[11px] text-soft-accent">
              PDF
            </span>
          </div>
        </SmallCard>

        <SmallCard href="/calculators" title="Calculators" text="Finance, health, school, dates and business." cta="See all calculators" wide>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex max-w-sm flex-wrap gap-2 text-[13.5px]">
              {popular.map((name) => (
                <span key={name} className="rounded-full border border-input bg-muted px-3.5 py-2">
                  {name}
                </span>
              ))}
            </div>
            <span className="font-heading text-6xl leading-none font-semibold text-primary">{calculatorCount}</span>
          </div>
        </SmallCard>
      </div>
    </section>
  );
}

function WhyCard({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-7">
      <div className="flex h-28 items-center justify-center gap-3 rounded-2xl border border-border bg-background" aria-hidden="true">
        {children}
      </div>
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1.5 text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}

export function WhyFast() {
  const key = "flex h-12 min-w-12 items-center justify-center rounded-xl border border-b-3 border-input bg-muted font-mono text-lg";
  return (
    <section aria-labelledby="why-heading" className={`${SECTION} pt-24 sm:pt-28`}>
      <Heading id="why-heading" eyebrow="Built for speed">
        From question to answer in one step.
      </Heading>
      <div className="grid gap-3.5 md:grid-cols-3">
        <WhyCard title="Answers as you type" text="Press ⌘K (Ctrl K on Windows), type “72 f to c” and read the result.">
          <span className={key}>⌘</span>
          <span className="text-subtle">+</span>
          <span className={key}>K</span>
        </WhyCard>
        <WhyCard title="Your tools, one tap away" text="Pin the tools you use most. They wait on your shelf when you come back.">
          {["EMI", "Currency"].map((name) => (
            <span key={name} className="flex h-11 items-center gap-2 rounded-xl border border-input bg-popover px-3.5 text-[13px] font-medium">
              <Heart className="size-3.5 fill-primary text-primary" />
              {name}
            </span>
          ))}
        </WhyCard>
        <WhyCard title="Free, no sign-up, any screen" text="No account and no paywall. Made to work on your phone and your laptop.">
          <span className="h-18 w-11 rounded-lg border-2 border-input" />
          <span className="h-16 w-24 rounded-lg border-2 border-input" />
          <span className="h-20 w-15 rounded-lg border-2 border-primary" />
        </WhyCard>
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section aria-labelledby="cta-heading" className={`${SECTION} pb-20 sm:pb-28`}>
      <div className="relative flex flex-wrap items-end justify-between gap-7 overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground sm:p-16">
        <span aria-hidden="true" className="absolute -top-16 -right-8 font-heading text-[320px] leading-none font-bold opacity-10">
          =
        </span>
        <div className="relative max-w-xl">
          <h2 id="cta-heading" className="text-[clamp(32px,4.6vw,58px)] leading-none font-semibold">
            Your next answer is one line away.
          </h2>
          <p className="mt-3.5 text-[17px] opacity-85">Free calculators and converters for everyday life. No sign-up.</p>
        </div>
        <div className="relative flex flex-wrap gap-2.5">
          <SearchButton className="flex h-13 items-center gap-2.5 rounded-2xl bg-foreground px-5 font-semibold text-background" />
          <a href="#tools" className="flex h-13 items-center rounded-2xl border-[1.5px] border-current px-5 font-semibold">
            Browse all tools
          </a>
        </div>
      </div>
    </section>
  );
}
