"use client";
import { useState } from "react";
import { Plus, Trash2, ChevronUp, ChevronDown, X } from "lucide-react";
import { CUSTOMIZATION_TYPES, type CustomizationOption } from "@/lib/types";

const TYPE_LABELS: Record<string, string> = { select: "Single choice", multiselect: "Multiple choice", text: "Short text", textarea: "Long text", number: "Number", color: "Colour", file: "File upload (logo)" };

const PRESETS: Record<string, CustomizationOption[]> = {
  Apparel: [
    { id: "size", label: "Sizes required", type: "multiselect", options: ["XS", "S", "M", "L", "XL", "XXL", "3XL"], required: true, helpText: "Add the size breakdown in requirements" },
    { id: "color", label: "Colour", type: "select", options: ["Black", "Navy", "Hi-Vis Orange", "Hi-Vis Yellow", "Grey", "White"], required: true },
    { id: "fabric", label: "Fabric", type: "select", options: ["100% Cotton", "Poly-Cotton 65/35", "Polyester"], required: false },
    { id: "branding", label: "Branding method", type: "select", options: ["Embroidery", "Screen printing", "Heat transfer", "No branding"], required: true },
    { id: "logo_placement", label: "Logo placement", type: "multiselect", options: ["Left chest", "Right chest", "Back", "Sleeve"], required: false },
    { id: "logo", label: "Logo file", type: "file", options: [], required: false },
  ],
  Industrial: [
    { id: "material", label: "Material", type: "select", options: ["Carbon steel", "Stainless steel 304", "Stainless steel 316", "Aluminium"], required: true },
    { id: "dimensions", label: "Dimensions / size", type: "text", options: [], required: true, helpText: "e.g. DN50, 2 inch, 120 × 80 mm" },
    { id: "finish", label: "Finish", type: "select", options: ["Plain", "Galvanised", "Powder coated", "Polished"], required: false },
    { id: "marking", label: "Laser marking / engraving text", type: "text", options: [], required: false },
  ],
};

export function CustomizationBuilder({ value, onChange }: { value: CustomizationOption[]; onChange: (v: CustomizationOption[]) => void }) {
  const [draftOpt, setDraftOpt] = useState<Record<number, string>>({});
  const update = (i: number, patch: Partial<CustomizationOption>) => onChange(value.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  const move = (i: number, d: number) => { const a = [...value]; const [x] = a.splice(i, 1); a.splice(i + d, 0, x); onChange(a); };
  const addChoice = (i: number) => {
    const raw = (draftOpt[i] || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!raw.length) return;
    update(i, { options: [...new Set([...value[i].options, ...raw])] });
    setDraftOpt({ ...draftOpt, [i]: "" });
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-500">Start from a preset:</span>
        {Object.keys(PRESETS).map((p) => <button key={p} type="button" className="btn-outline btn-sm" onClick={() => { if (!value.length || confirm("Replace current options with this preset?")) onChange(PRESETS[p].map((o) => ({ ...o }))); }}>{p}</button>)}
      </div>
      {value.map((o, i) => (
        <div key={i} className="rounded-xl border border-ink-100 bg-ink-50/40 p-4" data-testid="custom-option">
          <div className="grid gap-3 md:grid-cols-[1fr_200px_auto]">
            <div><label className="label text-xs">Option label</label><input className="input" value={o.label} onChange={(e) => update(i, { label: e.target.value, id: o.id || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "_") })} placeholder="e.g. Logo placement" /></div>
            <div><label className="label text-xs">Field type</label><select className="input" value={o.type} onChange={(e) => update(i, { type: e.target.value as CustomizationOption["type"] })}>{CUSTOMIZATION_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}</select></div>
            <div className="flex items-end gap-1 pb-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 hover:bg-white disabled:opacity-30" aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="rounded p-1.5 hover:bg-white disabled:opacity-30" aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Remove option"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          {(o.type === "select" || o.type === "multiselect") && (
            <div className="mt-3">
              <label className="label text-xs">Choices</label>
              <div className="flex flex-wrap gap-1.5">
                {o.options.map((c) => <span key={c} className="chip">{c}<button type="button" onClick={() => update(i, { options: o.options.filter((x) => x !== c) })} aria-label={`Remove ${c}`}><X className="h-3 w-3" /></button></span>)}
              </div>
              <div className="mt-2 flex gap-2"><input className="input" placeholder="Add choices (comma separated) and press Enter" value={draftOpt[i] || ""} onChange={(e) => setDraftOpt({ ...draftOpt, [i]: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addChoice(i); } }} /><button type="button" className="btn-dark btn-sm" onClick={() => addChoice(i)}>Add</button></div>
            </div>
          )}
          <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
            <input className="input" value={o.helpText || ""} onChange={(e) => update(i, { helpText: e.target.value })} placeholder="Help text shown to customers (optional)" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-500" checked={o.required} onChange={(e) => update(i, { required: e.target.checked })} />Required</label>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { id: `option_${value.length + 1}`, label: "", type: "select", options: [], required: false }])} className="btn-outline" data-testid="add-custom-option"><Plus className="h-4 w-4" />Add customization option</button>
    </div>
  );
}
