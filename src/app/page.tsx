import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { CallToAction, Marquee, MostUsed, WhyFast } from "@/components/home/sections";
import { Shelf, ToolExplorer, type ExplorerTool } from "@/components/home/tool-explorer";
import { CATEGORY_LIST } from "@/lib/categories";
import { getAllCalculators, getPopularCalculators } from "@/lib/calculators/registry";
import { getAllConverters, isFileConverter } from "@/lib/converters/registry";
import { getSearchableIndex } from "@/lib/search";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = buildMetadata({
  title: `${SITE_NAME} — Free Online Calculators & Unit Converters`,
  description:
    "Free calculators, converters, a background remover and a file compressor. No sign-up.",
  path: "/",
});

const FILES_GROUP = "Files & media";

export default function HomePage() {
  const fileSlugs = new Set(getAllConverters().filter(isFileConverter).map((c) => c.slug));
  const tools: ExplorerTool[] = getSearchableIndex().map((tool) => ({
    ...tool,
    group:
      tool.type === "converter" && fileSlugs.has(tool.slug)
        ? FILES_GROUP
        : (CATEGORY_LIST.find((c) => c.slug === tool.category)?.name ?? "Converters"),
  }));
  const present = new Set(tools.map((t) => t.group));
  const groups = [...CATEGORY_LIST.map((c) => c.name), FILES_GROUP].filter((name) => present.has(name));

  return (
    <>
      <Hero tools={tools} />
      <Marquee tools={tools} />
      <MostUsed
        calculatorCount={getAllCalculators().length}
        popular={getPopularCalculators(6).map((c) => c.name.replace(/ Calculator$/, ""))}
      />
      <WhyFast />
      <Shelf tools={tools} />
      <ToolExplorer tools={tools} groups={groups} />
      <CallToAction />
    </>
  );
}
