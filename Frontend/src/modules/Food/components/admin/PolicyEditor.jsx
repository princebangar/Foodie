import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Plus, Trash2, Loader2, Save, Eye, Pencil } from "lucide-react"
import api from "@food/api"
import { Textarea } from "@food/components/ui/textarea"
import { legalHtmlToPlainText, plainTextToLegalHtml } from "@food/utils/legalContentFormat"
import PolicySectionsView from "@food/components/user/PolicySectionsView"

const ROLES = ["user", "restaurant", "delivery"]
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * One admin editor for every policy page (terms / privacy / refund / shipping / cancellation),
 * with a tab per app. Sections are written as "## 1. Title" headings; the apps and website show
 * them as chips + accordion cards. `withGlance` adds the Kailo-style "at a glance" cards and the
 * "step by step" charges list (refund / cancellation pages).
 */
export default function PolicyEditor({ baseKey, label, withGlance = false, sample = "", glanceSample = null }) {
  const [role, setRole] = useState("user")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [view, setView] = useState("edit")
  const [form, setForm] = useState({ title: "", intro: "", lastUpdated: "", content: "", extra: null })

  const keyFor = (r) => (r === "user" ? baseKey : `${baseKey}_${r}`)

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      try {
        const res = await api.get(`/food/admin/pages-social-media/${keyFor(role)}`, { contextModule: "admin" })
        const d = res?.data?.data || {}
        if (!alive) return
        setForm({
          title: d.title || `${label}${role === "user" ? "" : ` - ${cap(role)}`}`,
          intro: d.intro || "",
          lastUpdated: d.lastUpdated || "",
          content: legalHtmlToPlainText(d.content || ""),
          extra: d.extra || null,
        })
      } catch {
        if (alive) setForm({ title: label, intro: "", lastUpdated: "", content: "", extra: null })
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [role, baseKey])

  const extra = form.extra || { glanceTitle: "", glance: [], stepsTitle: "", stepsSubtitle: "", steps: [] }
  const setExtra = (patch) => setForm((f) => ({ ...f, extra: { ...extra, ...patch } }))
  const updateRow = (list, idx, patch) => {
    const arr = [...(extra[list] || [])]
    arr[idx] = { ...arr[idx], ...patch }
    setExtra({ [list]: arr })
  }

  const save = async () => {
    try {
      setSaving(true)
      const res = await api.put(
        `/food/admin/pages-social-media/${keyFor(role)}`,
        {
          title: form.title,
          intro: form.intro,
          lastUpdated: form.lastUpdated,
          content: plainTextToLegalHtml(form.content),
          extra: withGlance ? extra : undefined,
        },
        { contextModule: "admin" }
      )
      if (res?.data?.success) {
        toast.success(`${cap(role)} ${label} saved`)
        setForm((f) => ({ ...f, lastUpdated: res.data.data?.lastUpdated || f.lastUpdated }))
      }
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-4 lg:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{label}</h1>
            <p className="text-sm text-slate-600 mt-1">
              Separate content for the User, Restaurant and Delivery apps and the website. Start every section with
              <code className="mx-1 px-1 bg-slate-200 rounded">## 1. Section title</code> to show it as a card.
            </p>
          </div>
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-5 py-2 text-sm font-semibold rounded-lg ${
                  role === r ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {cap(r)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setView(view === "edit" ? "preview" : "edit")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold"
              >
                {view === "edit" ? <Eye className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                {view === "edit" ? "Preview" : "Edit"}
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors text-white text-sm font-semibold disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
              </button>
            </div>

            {view === "preview" ? (
              <div className="bg-gray-50 rounded-xl border">
                <PolicySectionsView
                  key={form.content.length + role}
                  content={plainTextToLegalHtml(form.content)}
                  intro={form.intro}
                  lastUpdated={form.lastUpdated}
                  extra={withGlance ? extra : null}
                />
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700">Page title</span>
                    <input
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700">Last updated (shown on page)</span>
                    <input
                      value={form.lastUpdated}
                      placeholder="Leave empty to use today's date"
                      onChange={(e) => setForm({ ...form, lastUpdated: e.target.value })}
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">Intro (highlighted box at the top)</span>
                  <Textarea
                    value={form.intro}
                    onChange={(e) => setForm({ ...form, intro: e.target.value })}
                    className="mt-1 min-h-[70px]"
                  />
                </label>

                {withGlance && (
                  <div className="rounded-xl border border-slate-200 p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-slate-900">At a glance cards</h3>
                      {glanceSample && !(extra.glance || []).length && !(extra.steps || []).length && (
                        <button onClick={() => setForm((f) => ({ ...f, extra: glanceSample }))} className="text-xs font-semibold text-slate-500 underline mr-auto ml-3">
                          Insert sample cards & steps
                        </button>
                      )}
                      <button
                        onClick={() => setExtra({ glance: [...(extra.glance || []), { label: "", value: "", note: "" }] })}
                        className="text-sm font-semibold text-blue-600 inline-flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" /> Add card
                      </button>
                    </div>
                    <input
                      value={extra.glanceTitle || ""}
                      placeholder="Heading (default: Cancellation at a glance)"
                      onChange={(e) => setExtra({ glanceTitle: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                    {(extra.glance || []).map((g, i) => (
                      <div key={i} className="grid md:grid-cols-[1fr_1fr_2fr_auto] gap-2">
                        <input value={g.label || ""} placeholder="Label e.g. FREE CANCELLATION" onChange={(e) => updateRow("glance", i, { label: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                        <input value={g.value || ""} placeholder="Value e.g. 60 seconds" onChange={(e) => updateRow("glance", i, { value: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                        <input value={g.note || ""} placeholder="Small note" onChange={(e) => updateRow("glance", i, { note: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                        <button onClick={() => setExtra({ glance: extra.glance.filter((_, j) => j !== i) })} className="p-2 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t">
                      <h3 className="font-semibold text-slate-900">Step by step charges</h3>
                      <button
                        onClick={() => setExtra({ steps: [...(extra.steps || []), { title: "", desc: "", badge: "" }] })}
                        className="text-sm font-semibold text-blue-600 inline-flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" /> Add step
                      </button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-2">
                      <input value={extra.stepsTitle || ""} placeholder="Heading (default: What you pay, step by step)" onChange={(e) => setExtra({ stepsTitle: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                      <input value={extra.stepsSubtitle || ""} placeholder="Sub heading" onChange={(e) => setExtra({ stepsSubtitle: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                    </div>
                    {(extra.steps || []).map((st, i) => (
                      <div key={i} className="grid md:grid-cols-[1fr_2fr_1fr_auto] gap-2">
                        <input value={st.title || ""} placeholder="When e.g. Before restaurant accepts" onChange={(e) => updateRow("steps", i, { title: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                        <input value={st.desc || ""} placeholder="Details" onChange={(e) => updateRow("steps", i, { desc: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                        <input value={st.badge || ""} placeholder="Badge e.g. Full refund" onChange={(e) => updateRow("steps", i, { badge: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                        <button onClick={() => setExtra({ steps: extra.steps.filter((_, j) => j !== i) })} className="p-2 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="block">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700">Content</span>
                    {sample && !form.content.trim() && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, content: sample })}
                        className="text-xs font-semibold text-blue-600"
                      >
                        Insert sample content
                      </button>
                    )}
                  </div>
                  <Textarea
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="mt-1 min-h-[480px] font-mono text-sm"
                    placeholder={"## 1. Section title\nParagraph text...\n- bullet point\n\n## 2. Next section"}
                  />
                </label>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
