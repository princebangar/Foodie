import { useMemo, useRef, useState } from "react"
import * as Icons from "lucide-react"
import { splitPolicySections, policyIconName } from "@food/utils/policySections"

const PROSE =
  "prose prose-slate max-w-none text-[14px] leading-relaxed prose-p:my-2 prose-p:text-gray-600 prose-li:my-1 prose-li:text-gray-600 prose-strong:text-gray-900 prose-ul:my-2 prose-a:text-[#CB202D] [&_span]:bg-transparent [&_span]:p-0"

function GlanceAndSteps({ extra }) {
  const glance = Array.isArray(extra?.glance) ? extra.glance.filter((g) => g && (g.label || g.value)) : []
  const steps = Array.isArray(extra?.steps) ? extra.steps.filter((s) => s && s.title) : []
  if (!glance.length && !steps.length) return null
  const tone = (badge = "") => {
    const b = String(badge).toLowerCase()
    if (/free|no charge|full refund/.test(b)) return "bg-emerald-50 text-emerald-700 border-emerald-200"
    if (/no refund|not/.test(b)) return "bg-red-50 text-red-700 border-red-200"
    return "bg-amber-50 text-amber-700 border-amber-200"
  }
  return (
    <div className="space-y-6 mb-6">
      {glance.length > 0 && (
        <div>
          <h2 className="text-base font-bold text-gray-900 mb-3">{extra.glanceTitle || "Cancellation at a glance"}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {glance.map((g, i) => (
              <div key={i} className="rounded-2xl border border-gray-200 bg-white p-4">
                <div className="w-8 h-8 rounded-full bg-[#CB202D]/10 text-[#CB202D] flex items-center justify-center mb-2">
                  <Icons.Clock3 className="w-4 h-4" />
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">{g.label}</p>
                <p className="text-lg font-extrabold text-gray-900 leading-tight mt-0.5">{g.value || "-"}</p>
                {g.note && <p className="text-[11px] text-gray-500 mt-1 leading-snug">{g.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
      {steps.length > 0 && (
        <div>
          <h2 className="text-base font-bold text-gray-900">{extra.stepsTitle || "What you pay, step by step"}</h2>
          {extra.stepsSubtitle && <p className="text-xs text-gray-500 mt-0.5">{extra.stepsSubtitle}</p>}
          <div className="mt-3 divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
            {steps.map((s, i) => (
              <div key={i} className="flex items-start gap-3 p-4">
                <div className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{s.title}</p>
                  {s.desc && <p className="text-xs text-gray-500 mt-0.5 leading-snug">{s.desc}</p>}
                </div>
                {s.badge && (
                  <span className={`text-[11px] font-semibold border rounded-full px-2.5 py-1 shrink-0 ${tone(s.badge)}`}>{s.badge}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Policy body in the "chips + numbered accordion" layout (Terms, Privacy, Refund, Shipping,
 * Cancellation). `content` is the CMS HTML, `intro` / `lastUpdated` / `extra` come from admin.
 */
export default function PolicySectionsView({ content, intro, lastUpdated, extra }) {
  const { intro: htmlIntro, sections } = useMemo(() => splitPolicySections(content), [content])
  const [open, setOpen] = useState(() => new Set(sections.map((s) => s.id)))
  const [active, setActive] = useState(sections[0]?.id)
  const refs = useRef({})
  const allOpen = open.size >= sections.length && sections.length > 0

  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const jump = (id) => {
    setActive(id)
    setOpen((prev) => new Set(prev).add(id))
    requestAnimationFrame(() => {
      const el = refs.current[id]
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 140
        window.scrollTo({ top: y, behavior: "smooth" })
      }
    })
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {lastUpdated && <p className="text-xs text-gray-500 mb-3">Last updated {lastUpdated}</p>}

      {(intro || htmlIntro) && (
        <div className="rounded-2xl bg-[#CB202D]/[0.06] border border-[#CB202D]/15 px-4 py-3 mb-5 text-sm text-gray-700 leading-relaxed">
          {intro ? <p>{intro}</p> : <div className={PROSE} dangerouslySetInnerHTML={{ __html: htmlIntro }} />}
        </div>
      )}

      <GlanceAndSteps extra={extra} />

      {sections.length > 0 ? (
        <>
          <div className="sticky top-16 md:top-20 z-40 -mx-4 px-4 py-2 bg-gray-50/95">
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {sections.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jump(s.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                    active === s.id
                      ? "bg-[#CB202D] text-white border-[#CB202D]"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
            <div className="flex justify-end mt-2">
              <button
                type="button"
                onClick={() => setOpen(allOpen ? new Set() : new Set(sections.map((s) => s.id)))}
                className="text-xs font-bold text-[#CB202D]"
              >
                {allOpen ? "Collapse all" : "Expand all"}
              </button>
            </div>
          </div>

          <div className="space-y-3 mt-2">
            {sections.map((s) => {
              const Icon = Icons[policyIconName(s.title)] || Icons.FileText
              const isOpen = open.has(s.id)
              return (
                <div
                  key={s.id}
                  ref={(el) => {
                    refs.current[s.id] = el
                  }}
                  className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggle(s.id)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#CB202D]/10 text-[#CB202D] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="flex-1 font-bold text-gray-900 text-[15px]">{s.title}</span>
                    <Icons.ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-0 border-t border-gray-100">
                      <div className={PROSE} dangerouslySetInnerHTML={{ __html: s.html }} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      ) : (
        content && (
          <div className="rounded-2xl bg-white border border-gray-200 p-5">
            <div className={PROSE} dangerouslySetInnerHTML={{ __html: content }} />
          </div>
        )
      )}
    </div>
  )
}
