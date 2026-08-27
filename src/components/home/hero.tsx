import Link from "next/link";
import { Sparkles, Calculator, ArrowLeftRight, Files, Download, type LucideIcon } from "lucide-react";
import { SearchTrigger } from "@/components/shared/search-trigger";

interface HeroProps {
  calculatorCount: number;
  converterCount: number;
  fileConverterCount: number;
  downloaderCount: number;
}

interface Service {
  href: string;
  icon: LucideIcon;
  label: string;
  description: string;
  gradient: string;
  count: number;
  isNew?: boolean;
}

export function Hero({ calculatorCount, converterCount, fileConverterCount, downloaderCount }: HeroProps) {
  const toolCount = calculatorCount + converterCount + fileConverterCount + downloaderCount;

  const services: Service[] = [
    {
      href: "/calculators",
      icon: Calculator,
      label: "Calculators",
      description: "Finance, health, math, and everyday calculations.",
      gradient: "from-indigo-500 to-violet-600",
      count: calculatorCount,
    },
    {
      href: "/converters",
      icon: ArrowLeftRight,
      label: "Unit & Currency Converters",
      description: "Length, weight, temperature, currency, and more.",
      gradient: "from-teal-500 to-emerald-600",
      count: converterCount,
    },
    {
      href: "/converters/files",
      icon: Files,
      label: "File Converters",
      description: "Convert images and other files, right in your browser.",
      gradient: "from-orange-500 to-rose-600",
      count: fileConverterCount,
    },
    {
      href: "/converters/downloaders",
      icon: Download,
      label: "Video Downloader",
      description: "Paste a YouTube link, save it as MP3 or MP4.",
      gradient: "from-red-500 to-rose-600",
      count: downloaderCount,
      isNew: true,
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,theme(colors.primary/18%),transparent)]"
      />
      <div className="bg-grid-fade absolute inset-0 -z-20" aria-hidden="true" />

      <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
        <div className="animate-in fade-in slide-in-from-bottom-3 duration-700 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft">
          <Sparkles className="size-3.5 text-primary" />
          {toolCount}+ free calculators, converters &amp; file tools
        </div>

        <h1 className="animate-in fade-in slide-in-from-bottom-4 duration-700 mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          Every calculation, <span className="text-primary">instantly.</span>
        </h1>

        <p className="animate-in fade-in slide-in-from-bottom-5 duration-700 mx-auto mt-5 max-w-xl text-balance text-lg text-muted-foreground">
          Fast, accurate calculators and unit converters for finance, health, school, and everyday
          life. No sign-up, no ads in your way.
        </p>

        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 mx-auto mt-8 flex max-w-md justify-center">
          <SearchTrigger className="flex h-12 max-w-md text-base shadow-soft" />
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-7 duration-700 mt-10">
          <p className="text-sm font-medium text-muted-foreground">Or jump straight to what you need</p>
          <div className="mt-4 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <Link
                key={service.href}
                href={service.href}
                className="group relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white ${service.gradient}`}
                  >
                    <service.icon className="size-5" />
                  </span>
                  {service.isNew && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <Sparkles className="size-3" /> New
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-semibold leading-tight tracking-tight group-hover:text-primary">
                    {service.label}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{service.description}</p>
                </div>
                <span className="mt-auto pt-1 text-xs font-medium text-muted-foreground">
                  {service.count} tool{service.count === 1 ? "" : "s"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
