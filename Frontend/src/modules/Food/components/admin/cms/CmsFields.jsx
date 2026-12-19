import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Loader2, Upload, Trash2, Plus, ArrowUp, ArrowDown, Save, RotateCcw } from "lucide-react"
import { adminAPI } from "@food/api"

const inputCls =
  "mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      {label && <span className="text-xs font-semibold text-slate-600">{label}</span>}
      {children}
      {hint && <span className="block text-[11px] text-slate-400 mt-1">{hint}</span>}
    </label>
  )
}

export function TextInput({ label, hint, value, onChange, placeholder, type = "text" }) {
  return (
    <Field label={label} hint={hint}>
      <input
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
        className={inputCls}
      />
    </Field>
  )
}

export function TextArea({ label, hint, value, onChange, rows = 3, placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <textarea rows={rows} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </Field>
  )
}

export function Toggle({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full shrink-0 transition-colors ${checked ? "bg-blue-600" : "bg-slate-300"}`}
        aria-pressed={!!checked}
      >
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  )
}

export function Checkbox({ label, checked, onChange }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-blue-600" />
      {label}
    </label>
  )
}

export function MediaUpload({ label, hint, value, onChange, accept = "image/*", kind = "image" }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  const pick = async (file) => {
    if (!file) return
    try {
      setBusy(true)
      const res = await adminAPI.uploadAppConfigMedia(file)
      const url = res?.data?.data?.url
      if (!url) throw new Error("Upload failed")
      onChange(url, res?.data?.data?.type)
      toast.success("Uploaded")
    } catch (e) {
      toast.error(e?.response?.data?.message || e.message || "Upload failed")
    } finally {
      setBusy(false)
      if (ref.current) ref.current.value = ""
    }
  }
  const isVideo = kind === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(String(value || ""))
  return (
    <Field label={label} hint={hint}>
      <div className="mt-1 flex items-center gap-3">
        <div className="w-24 h-16 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            isVideo ? (
              <video src={value} className="w-full h-full object-cover" muted />
            ) : (
              <img src={value} alt="" className="w-full h-full object-cover" />
            )
          ) : (
            <span className="text-[10px] text-slate-400">No file</span>
          )}
        </div>
        <input ref={ref} type="file" accept={accept} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold hover:bg-slate-50"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} className="p-2 text-red-500" title="Remove">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </Field>
  )
}

/** Generic list editor: renderItem(item, update) draws the fields of one row. */
export function ListEditor({ items, onChange, renderItem, newItem, addLabel = "Add", itemTitle }) {
  const list = Array.isArray(items) ? items : []
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const next = [...list]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="space-y-3">
      {list.map((item, i) => (
        <div key={item?.id || i} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              {itemTitle ? itemTitle(item, i) : `#${i + 1}`}
            </span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => move(i, -1)} className="p-1.5 text-slate-500 hover:text-slate-900"><ArrowUp className="w-4 h-4" /></button>
              <button type="button" onClick={() => move(i, 1)} className="p-1.5 text-slate-500 hover:text-slate-900"><ArrowDown className="w-4 h-4" /></button>
              <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
          {renderItem(item, (patch) => {
            const next = [...list]
            next[i] = { ...next[i], ...patch }
            onChange(next)
          }, i)}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...list, typeof newItem === "function" ? newItem() : { ...newItem }])}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-blue-300 text-blue-600 text-sm font-semibold hover:bg-blue-50"
      >
        <Plus className="w-4 h-4" /> {addLabel}
      </button>
    </div>
  )
}

export function Card({ title, subtitle, children, right }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      {(title || right) && (
        <div className="flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-base font-bold text-slate-900">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  )
}

/** Immutable set by dotted path: setIn(obj, "a.b.0.c", v). */
export function setIn(obj, path, value) {
  const keys = String(path).split(".")
  const clone = Array.isArray(obj) ? [...obj] : { ...(obj || {}) }
  let cur = clone
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i]
    const nextVal = cur[k]
    cur[k] = Array.isArray(nextVal) ? [...nextVal] : { ...(nextVal || {}) }
    cur = cur[k]
  }
  cur[keys[keys.length - 1]] = value
  return clone
}

export const getIn = (obj, path) => String(path).split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj)

/** Loads one app-config key; returns [data, setPath, save, state]. */
export function useAppConfigEditor(key) {
  const [data, setData] = useState(null)
  const [saved, setSaved] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await adminAPI.getAppConfig(key)
        if (alive) {
          setData(res?.data?.data || {})
          setSaved(res?.data?.data || {})
        }
      } catch {
        toast.error("Failed to load settings")
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [key])

  const set = (path, value) => setData((d) => setIn(d, path, value))
  const save = async () => {
    try {
      setSaving(true)
      const res = await adminAPI.saveAppConfig(key, data)
      setData(res?.data?.data || data)
      setSaved(res?.data?.data || data)
      toast.success("Saved")
      return true
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to save")
      return false
    } finally {
      setSaving(false)
    }
  }
  const resetDefaults = async () => {
    if (!window.confirm("Reset this section to the default values? Unsaved changes are lost.")) return
    const res = await adminAPI.getAppConfigDefaults(key)
    setData(res?.data?.data || {})
  }
  const dirty = JSON.stringify(data) !== JSON.stringify(saved)
  return { data, set, setData, save, saving, loading, dirty, resetDefaults }
}

export function SaveBar({ onSave, saving, dirty, onReset, extra }) {
  return (
    <div className="flex flex-wrap items-center gap-2 md:shrink-0">
      {extra}
      {onReset && (
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
          <RotateCcw className="w-4 h-4" /> Defaults
        </button>
      )}
      <button
        type="button"
        onClick={onSave}
        disabled={saving || !dirty}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors text-white text-sm font-semibold whitespace-nowrap disabled:opacity-50"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save changes
      </button>
    </div>
  )
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
            active === t.id ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
