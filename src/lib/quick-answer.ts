/**
 * Turns a one-line question ("5 km to mi", "20% off 4500") into an answer.
 * Unit conversions run through the same definitions as the converter pages, so
 * the two can never disagree.
 */
import digitalStorage from "@/lib/converters/definitions/digital-storage";
import length from "@/lib/converters/definitions/length";
import speed from "@/lib/converters/definitions/speed";
import temperature from "@/lib/converters/definitions/temperature";
import weight from "@/lib/converters/definitions/weight";
import { formatConversionValue } from "@/lib/format";
import type { ConverterDefinition } from "@/lib/converters/types";

export interface QuickAnswer {
  from: string;
  to: string;
  note: string;
  tool: string;
  href: string;
}

type Unit = [ConverterDefinition, string];

const units = (def: ConverterDefinition, map: Record<string, string>) =>
  Object.fromEntries(Object.entries(map).map(([alias, id]) => [alias, [def, id] as Unit]));

const UNITS: Record<string, Unit> = {
  ...units(length, {
    mm: "millimeter", cm: "centimeter", m: "meter", km: "kilometer", in: "inch", inch: "inch",
    inches: "inch", ft: "foot", feet: "foot", yd: "yard", mi: "mile", mile: "mile", miles: "mile",
  }),
  ...units(weight, { mg: "milligram", g: "gram", kg: "kilogram", oz: "ounce", lb: "pound", lbs: "pound" }),
  ...units(digitalStorage, { kb: "kilobyte", mb: "megabyte", gb: "gigabyte", tb: "terabyte" }),
  ...units(speed, { "m/s": "meterPerSecond", "km/h": "kilometerPerHour", kmh: "kilometerPerHour", mph: "milePerHour" }),
  ...units(temperature, { c: "celsius", f: "fahrenheit", k: "kelvin" }),
};

const NUMBER = String.raw`(-?\d+(?:\.\d+)?)`;
const PERCENT_OF = new RegExp(`^${NUMBER}\\s*%\\s*of\\s*${NUMBER}$`);
const PERCENT_OFF = new RegExp(`^${NUMBER}\\s*%\\s*off\\s*${NUMBER}$`);
const CONVERSION = new RegExp(`^${NUMBER}\\s*([a-z/]+)\\s+(?:to|in|=)\\s+([a-z/]+)$`);

/** + - * / and brackets, parsed by hand so user input is never executed. */
function arithmetic(input: string): number | null {
  const tokens = input.match(/\d+(?:\.\d+)?|[-+*/()]/g) ?? [];
  if (tokens.join("") !== input.replace(/\s/g, "") || !/\d[)]*[-+*/]/.test(tokens.join(""))) return null;
  let i = 0;
  const factor = (): number => {
    const token = tokens[i++];
    if (token === "-") return -factor();
    if (token === "(") {
      const value = sum();
      return tokens[i++] === ")" ? value : NaN;
    }
    return /^\d/.test(token ?? "") ? Number(token) : NaN;
  };
  const product = (): number => {
    let value = factor();
    while (tokens[i] === "*" || tokens[i] === "/") value = tokens[i++] === "*" ? value * factor() : value / factor();
    return value;
  };
  const sum = (): number => {
    let value = product();
    while (tokens[i] === "+" || tokens[i] === "-") value = tokens[i++] === "+" ? value + product() : value - product();
    return value;
  };
  const result = sum();
  return i === tokens.length && Number.isFinite(result) ? result : null;
}

export function quickAnswer(raw: string): QuickAnswer | null {
  const query = raw.trim().toLowerCase().replace(/°/g, "").replace(/,/g, "");
  if (!query || query.length > 80) return null;

  let match = query.match(PERCENT_OF);
  if (match) {
    return {
      from: `${match[1]}% of ${match[2]}`,
      to: formatConversionValue((Number(match[1]) / 100) * Number(match[2])),
      note: "Percentage of a number",
      tool: "Percentage Calculator",
      href: "/calculators/math/percentage-calculator",
    };
  }

  match = query.match(PERCENT_OFF);
  if (match) {
    const saved = (Number(match[1]) / 100) * Number(match[2]);
    return {
      from: `${match[2]} − ${match[1]}%`,
      to: formatConversionValue(Number(match[2]) - saved),
      note: `You save ${formatConversionValue(saved)}`,
      tool: "Discount Calculator",
      href: "/calculators/finance/discount-calculator",
    };
  }

  match = query.match(CONVERSION);
  if (match) {
    const from = UNITS[match[2]];
    const to = UNITS[match[3]];
    if (!from || !to || from[0] !== to[0] || from[0].kind !== "numeric") return null;
    const def = from[0];
    const symbol = (id: string) => def.units.find((u) => u.id === id)?.symbol ?? id;
    return {
      from: `${match[1]} ${symbol(from[1])}`,
      to: `${formatConversionValue(def.convert(Number(match[1]), from[1], to[1]))} ${symbol(to[1])}`,
      note: def === digitalStorage ? "Binary units (1 GB = 1,024 MB)" : def.name,
      tool: def.name,
      href: `/converters/${def.slug}`,
    };
  }

  const result = arithmetic(query);
  return result === null
    ? null
    : {
        from: raw.trim(),
        to: formatConversionValue(result),
        note: "Arithmetic",
        tool: "Scientific Calculator",
        href: "/calculators/math/scientific-calculator",
      };
}
