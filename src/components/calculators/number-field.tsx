"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { CalculatorInput } from "@/lib/calculators/types";

const trim = (n: number) => String(Number(n.toFixed(2)));

/**
 * A number box with an optional slider. With `yearsToggle`, the stored value
 * stays in months while the visitor may view and type it in years.
 */
export function NumberField({
  input,
  value,
  invalid,
  onChange,
}: {
  input: CalculatorInput;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  const [inYears, setInYears] = useState(false);
  // What the visitor is typing in years, kept so "2." isn't rewritten mid-keystroke.
  const [draft, setDraft] = useState<string | null>(null);

  const factor = inYears ? 12 : 1;
  const shown = !inYears ? value : (draft ?? (value === "" ? "" : trim(Number(value) / 12)));
  const slider = input.slider && {
    min: inYears ? 1 : input.slider.min,
    max: input.slider.max / factor,
    step: inYears ? 1 : input.slider.step,
  };

  function change(next: string) {
    if (!inYears) return onChange(next);
    setDraft(next);
    onChange(next === "" ? "" : String(Math.round(Number(next) * 12)));
  }

  return (
    <div className="space-y-2">
      <Input
        id={input.id}
        type="number"
        inputMode="decimal"
        placeholder={input.placeholder}
        min={inYears ? undefined : input.min}
        max={inYears ? undefined : input.max}
        step={inYears ? "any" : input.step}
        value={shown}
        onChange={(e) => change(e.target.value)}
        onBlur={() => setDraft(null)}
        aria-invalid={invalid}
        className="h-11 font-mono text-base"
      />
      {slider && (
        <input
          type="range"
          aria-label={`${input.label} slider`}
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={Number(shown) || slider.min}
          onChange={(e) => {
            setDraft(null);
            onChange(String(Number(e.target.value) * factor));
          }}
          className="h-7 w-full cursor-pointer accent-primary"
          data-no-print="true"
        />
      )}
      {input.yearsToggle && (
        <div role="group" aria-label={`${input.label} unit`} className="flex gap-2">
          {["Months", "Years"].map((unit) => {
            const on = inYears === (unit === "Years");
            return (
              <button
                key={unit}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setDraft(null);
                  setInYears(unit === "Years");
                }}
                className={cn(
                  "h-9 rounded-full border px-3.5 text-[13px] font-medium",
                  on ? "border-foreground bg-foreground text-background" : "border-input text-muted-foreground",
                )}
              >
                {unit}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
