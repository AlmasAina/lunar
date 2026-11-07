"use client";
import type { CustomizationOption, CustomizationValues } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLOR_HEX: Record<string, string> = {
  black: "#111", white: "#fff", navy: "#1f2a44", "navy blue": "#1f2a44", orange: "#f26b1d", "hi-vis orange": "#ff6a00", "hi-vis yellow": "#e6ff00",
  yellow: "#facc15", red: "#dc2626", blue: "#2563eb", "royal blue": "#1d4ed8", grey: "#6b7280", gray: "#6b7280", "charcoal": "#36454f", green: "#16a34a",
  khaki: "#c3b091", olive: "#556b2f", maroon: "#7f1d1d", silver: "#c0c0c0",
};

export function CustomizationFields({
  options, values, onChange, errors,
}: { options: CustomizationOption[]; values: CustomizationValues; onChange: (v: CustomizationValues) => void; errors: Record<string, string> }) {
  const set = (id: string, v: string | string[]) => onChange({ ...values, [id]: v });
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {options.filter((o) => o.type !== "file").map((o) => {
        const err = errors[`customization.${o.id}`];
        const wide = o.type === "textarea" || o.type === "multiselect" || (o.type === "select" && o.options.length > 4);
        const id = `cust-${o.id}`;
        return (
          <div key={o.id} className={cn(wide && "sm:col-span-2")}>
            <label className="label" htmlFor={id}>{o.label}{o.required && <span className="text-brand-600"> *</span>}</label>
            {o.type === "select" && o.options.length <= 6 ? (
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby={id} id={id}>
                {o.options.map((opt) => {
                  const selected = values[o.id] === opt;
                  const hex = COLOR_HEX[opt.toLowerCase()];
                  return (
                    <button type="button" key={opt} role="radio" aria-checked={selected} onClick={() => set(o.id, selected ? "" : opt)}
                      className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition", selected ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-500/20" : "border-ink-200 hover:border-ink-400")}>
                      {hex && <span className="h-4 w-4 rounded-full border border-ink-200" style={{ background: hex }} />}
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : o.type === "select" ? (
              <select id={id} className="input" value={(values[o.id] as string) || ""} onChange={(e) => set(o.id, e.target.value)}>
                <option value="">Select {o.label.toLowerCase()}</option>
                {o.options.map((opt) => <option key={opt}>{opt}</option>)}
              </select>
            ) : o.type === "multiselect" ? (
              <div className="flex flex-wrap gap-2" id={id}>
                {o.options.map((opt) => {
                  const arr = (values[o.id] as string[]) || [];
                  const on = arr.includes(opt);
                  return (
                    <button type="button" key={opt} aria-pressed={on} onClick={() => set(o.id, on ? arr.filter((x) => x !== opt) : [...arr, opt])}
                      className={cn("rounded-lg border px-3 py-2 text-sm font-medium transition", on ? "border-brand-500 bg-brand-500 text-white" : "border-ink-200 hover:border-ink-400")}>
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : o.type === "textarea" ? (
              <textarea id={id} rows={3} className="input" value={(values[o.id] as string) || ""} onChange={(e) => set(o.id, e.target.value)} maxLength={2000} />
            ) : o.type === "color" ? (
              <div className="flex gap-2">
                <input type="color" aria-label={`${o.label} picker`} className="h-11 w-14 cursor-pointer rounded-lg border border-ink-200" value={/^#[0-9a-f]{6}$/i.test(String(values[o.id] || "")) ? String(values[o.id]) : "#f26b1d"} onChange={(e) => set(o.id, e.target.value)} />
                <input id={id} className="input" placeholder="e.g. Pantone 1585 C or #F26B1D" value={(values[o.id] as string) || ""} onChange={(e) => set(o.id, e.target.value)} />
              </div>
            ) : (
              <input id={id} type={o.type === "number" ? "number" : "text"} min={0} className="input" value={(values[o.id] as string) || ""} onChange={(e) => set(o.id, e.target.value)} maxLength={500} />
            )}
            {o.helpText && <p className="mt-1 text-xs text-ink-500">{o.helpText}</p>}
            {err && <p className="field-error" role="alert">{err}</p>}
          </div>
        );
      })}
    </div>
  );
}
