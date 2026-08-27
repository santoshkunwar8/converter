import { SITE_NAME, SITE_URL } from "./constants";
import type { FaqItem } from "@/types";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
  };
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.path, SITE_URL).toString(),
    })),
  };
}

export function faqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export interface ItemListEntry {
  name: string;
  path: string;
}

/** For collection/listing pages (calculators index, converters index, category pages) — helps Google
 *  understand the page as a curated list of tools rather than plain unstructured content. */
export function itemListJsonLd(items: ItemListEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: new URL(item.path, SITE_URL).toString(),
    })),
  };
}

/** For an exact-match "convert X to Y" landing page — eligible for HowTo rich results in Google. */
interface HowToStepOption {
  name: string;
  text: string;
}

const DEFAULT_HOW_TO_STEPS: HowToStepOption[] = [
  { name: "Upload your file", text: "Drag and drop your file, or click to browse and select it." },
  { name: "Choose the output format", text: "The target format is already selected for you on this page." },
  { name: "Download the result", text: "Once conversion finishes, click Download to save the converted file." },
];

export function howToJsonLd(options: {
  name: string;
  description: string;
  totalTime?: string;
  steps?: HowToStepOption[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: options.name,
    description: options.description,
    totalTime: options.totalTime ?? "PT1M",
    step: (options.steps ?? DEFAULT_HOW_TO_STEPS).map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

interface SoftwareApplicationOptions {
  name: string;
  description: string;
  path: string;
  category: "calculator" | "converter";
}

export function softwareApplicationJsonLd(options: SoftwareApplicationOptions) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: options.name,
    description: options.description,
    url: new URL(options.path, SITE_URL).toString(),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    isAccessibleForFree: true,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };
}
