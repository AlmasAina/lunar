"use client";
import { useState } from "react";
import { Plus, Trash2, ChevronUp, ChevronDown, Loader2, Save } from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { ImageField } from "./MediaPicker";
import { useToast } from "./Toast";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { ICON_NAMES } from "@/components/ui/Icon";

export type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "richtext" | "image" | "url" | "number" | "boolean" | "select" | "icon" | "stringlist" | "group" | "list";
  options?: string[];
  fields?: Field[];
  help?: string;
  itemLabel?: string;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
type Obj = Record<string, any>;

function emptyFor(fields: Field[]): Obj {
  const o: Obj = {};
  for (const f of fields) o[f.key] = f.type === "list" || f.type === "stringlist" ? [] : f.type === "group" ? emptyFor(f.fields || []) : f.type === "boolean" ? false : f.type === "number" ? 0 : f.type === "icon" ? "cog" : "";
  return o;
}

function FieldInput({ field, value, onChange, error }: { field: Field; value: any; onChange: (v: any) => void; error?: string }) {
  const id = `f-${field.key}-${Math.random().toString(36).slice(2, 7)}`;
  switch (field.type) {
    case "text":
    case "url":
      return <div><label className="label" htmlFor={id}>{field.label}</label><input id={id} className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />{field.help && <p className="mt-1 text-xs text-ink-500">{field.help}</p>}{error && <p className="field-error">{error}</p>}</div>;
    case "number":
      return <div><label className="label" htmlFor={id}>{field.label}</label><input id={id} type="number" step="any" className="input" value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))} />{field.help && <p className="mt-1 text-xs text-ink-500">{field.help}</p>}</div>;
    case "textarea":
      return <div><label className="label" htmlFor={id}>{field.label}</label><textarea id={id} rows={3} className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />{field.help && <p className="mt-1 text-xs text-ink-500">{field.help}</p>}{error && <p className="field-error">{error}</p>}</div>;
    case "richtext":
      return <div><span className="label">{field.label}</span><RichTextEditor value={value ?? ""} onChange={onChange} minHeight={140} /></div>;
    case "image":
      return <ImageField label={field.label} value={value ?? ""} onChange={onChange} />;
    case "boolean":
      return <label className="flex items-center gap-2.5 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-500" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{field.label}</label>;
    case "select":
      return <div><label className="label" htmlFor={id}>{field.label}</label><select id={id} className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>{field.options?.map((o) => <option key={o}>{o}</option>)}</select>{field.help && <p className="mt-1 text-xs text-ink-500">{field.help}</p>}</div>;
    case "icon":
      return <div><label className="label" htmlFor={id}>{field.label}</label><select id={id} className="input" value={value ?? "cog"} onChange={(e) => onChange(e.target.value)}>{ICON_NAMES.map((o) => <option key={o}>{o}</option>)}</select></div>;
    case "stringlist": {
      const arr: string[] = Array.isArray(value) ? value : [];
      return (
        <div>
          <span className="label">{field.label}</span>
          <div className="space-y-2">
            {arr.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input className="input" value={s} onChange={(e) => onChange(arr.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`${field.label} ${i + 1}`} />
                <button type="button" onClick={() => onChange(arr.filter((_, j) => j !== i))} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <button type="button" onClick={() => onChange([...arr, ""])} className="btn-outline btn-sm"><Plus className="h-3.5 w-3.5" />Add</button>
          </div>
          {field.help && <p className="mt-1 text-xs text-ink-500">{field.help}</p>}
        </div>
      );
    }
    case "group":
      return (
        <fieldset className="rounded-xl border border-ink-100 p-4">
          <legend className="px-1 text-sm font-bold">{field.label}</legend>
          <FieldSet fields={field.fields || []} value={value || {}} onChange={onChange} />
        </fieldset>
      );
    case "list": {
      const arr: Obj[] = Array.isArray(value) ? value : [];
      const move = (i: number, d: number) => { const a = [...arr]; const [x] = a.splice(i, 1); a.splice(i + d, 0, x); onChange(a); };
      return (
        <div>
          <span className="label">{field.label}</span>
          <div className="space-y-3">
            {arr.map((item, i) => (
              <div key={i} className="rounded-xl border border-ink-100 bg-ink-50/50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-500">{field.itemLabel || "Item"} {i + 1}</span>
                  <div className="flex gap-1">
                    <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1 hover:bg-white disabled:opacity-30" aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
                    <button type="button" disabled={i === arr.length - 1} onClick={() => move(i, 1)} className="rounded p-1 hover:bg-white disabled:opacity-30" aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onChange(arr.filter((_, j) => j !== i))} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Remove item"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <FieldSet fields={field.fields || []} value={item} onChange={(v) => onChange(arr.map((x, j) => (j === i ? v : x)))} />
              </div>
            ))}
            <button type="button" onClick={() => onChange([...arr, emptyFor(field.fields || [])])} className="btn-outline btn-sm"><Plus className="h-3.5 w-3.5" />Add {field.itemLabel?.toLowerCase() || "item"}</button>
          </div>
        </div>
      );
    }
  }
}

export function FieldSet({ fields, value, onChange, errors = {} }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void; errors?: Record<string, string> }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={["textarea", "richtext", "list", "group", "stringlist"].includes(f.type) ? "md:col-span-2" : ""}>
          <FieldInput field={f} value={value?.[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} error={errors[f.key]} />
        </div>
      ))}
    </div>
  );
}

export type Section = { title: string; description?: string; key: string; fields: Field[] };

/** Generic settings editor: sections of fields bound to one settings document. */
export function SettingsEditor({ settingKey, sections, initial, rootFields, inlineSave, title }: { settingKey: string; sections?: Section[]; rootFields?: Field[]; initial: Obj; inlineSave?: boolean; title?: string }) {
  const [value, setValue] = useState<Obj>(initial);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toast = useToast();
  async function save() {
    setSaving(true); setErrors({});
    try {
      const saved = await api<Obj>(`/api/admin/settings/${settingKey}`, { method: "PUT", body: value });
      setValue(saved);
      toast("success", "Changes saved and published");
    } catch (e) {
      setErrors((e as ApiError).fields || {});
      toast("error", errorMessage(e));
    }
    setSaving(false);
  }
  return (
    <div className={inlineSave ? "space-y-6" : "space-y-6 pb-24"}>
      {rootFields && (
        <div className="card p-6">
          {title && <h2 className="mb-4 text-lg font-bold">{title}</h2>}
          <FieldSet fields={rootFields} value={value} onChange={setValue} errors={errors} />
          {inlineSave && <div className="mt-6 flex justify-end"><button onClick={save} disabled={saving} className="btn-primary" data-testid={`save-${settingKey}`}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save {title?.toLowerCase() || "changes"}</button></div>}
        </div>
      )}
      {sections?.map((s) => (
        <section key={s.key} className="card p-6">
          <h2 className="text-lg font-bold">{s.title}</h2>
          {s.description && <p className="mb-4 mt-0.5 text-sm text-ink-500">{s.description}</p>}
          <div className="mt-4"><FieldSet fields={s.fields} value={value[s.key] || {}} onChange={(v) => setValue({ ...value, [s.key]: v })} /></div>
        </section>
      ))}
      {!inlineSave && <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-ink-100 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="flex justify-end"><button onClick={save} disabled={saving} className="btn-primary" data-testid="settings-save">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save changes</button></div>
      </div>}
    </div>
  );
}
