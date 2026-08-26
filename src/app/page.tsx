import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { getAllCalculators } from "@/lib/calculators/registry";
import { getAllConverters, isFileConverter } from "@/lib/converters/registry";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = buildMetadata({
  title: `${SITE_NAME} — Free Online Calculators & Unit Converters`,
  description:
    "Hundreds of free, fast, and accurate calculators and unit converters for finance, health, education, math, and everyday life.",
  path: "/",
});

export default function HomePage() {
  const calculatorCount = getAllCalculators().length;
  const allConverters = getAllConverters();
  const fileConverterCount = allConverters.filter(isFileConverter).length;
  const converterCount = allConverters.length - fileConverterCount;

  return (
    <Hero
      calculatorCount={calculatorCount}
      converterCount={converterCount}
      fileConverterCount={fileConverterCount}
    />
  );
}
