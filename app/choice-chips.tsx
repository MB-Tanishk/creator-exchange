"use client";

import { Icon } from "@/app/ui-icon";

export function ChoiceChips({
  label,
  name,
  choices,
  value,
  onChange,
}: {
  label: string;
  name?: string;
  choices: Record<string, string>;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <span className="text-[0.88rem] font-bold text-ink">{label}</span>
      {name && <input type="hidden" name={name} value={value} />}
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {Object.entries(choices).map(([key, text]) => {
          const selected = value === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-pressed={selected}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.84rem] font-bold transition-colors motion-reduce:transition-none ${
                selected
                  ? "border-accent bg-accent text-paper"
                  : "border-line bg-page text-ink hover:border-field-line hover:bg-sky/50"
              }`}
            >
              {selected && <Icon name="check" size={14} />}
              <span>{text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
