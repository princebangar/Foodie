import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Crown, Ban, Loader2, Send, Settings2, X } from "lucide-react"
import apiClient from "@food/api"
import { adminAPI } from "@food/api"
import { useAppConfigEditor, TextInput, SaveBar } from "@food/components/admin/cms/CmsFields"

const TABS = [
  { id: "reputed", label: "Reputed customers", icon: Crown },
  { id: "cancellers", label: "Frequent cancellers", icon: Ban },
]

/** Admin > Customers > Segments: top customers for special / Diamond offers, and customers who cancel a lot. */
export default function CustomerSegments() {
  const [type, setType] = useState("reputed")
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], pagination: {}, min: 0 })
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(new Set())
  const [composer, setComposer] = useState(null)
  const [sending, setSending] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const rules = useAppConfigEditor("customer_segments")

  const load = async () => {
    setLoading(true)
    try {
      const res = await apiClient.get("/food/admin/customer-segments", { params: { type, page, limit: 20 }, contextModule: "admin" })
      setData(res?.data?.data || { items: [] })
    } catch {
      toast.error("Failed to load customers")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setSelected(new Set())
    load()
  }, [type, page])

  const toggleAll = () =>
    setSelected(selected.size === data.items.length ? new Set() : new Set(data.items.map((c) => String(c.userId))))

  const openComposer = (preset) => {
    if (!selected.size) return toast.error("Select customers first")
    setComposer(
      preset === "diamond"
        ? { title: "💎 A Diamond offer just for you", message: "You are one of our most loved customers. Enjoy an exclusive Diamond discount on your next order!", category: "diamond_offer" }
        : preset === "warning"
          ? { title: "Please avoid cancelling orders", message: "We noticed several cancelled orders on your account. Frequent cancellations may block Cash on Delivery for your account.", category: "account_warning" }
          : { title: "A special offer for you", message: "Thanks for ordering with Foodie! Here is a special offer on your next order.", category: "special_offer" }
    )
  }

  const send = async () => {
    try {
      setSending(true)
      const res = await apiClient.post(
        "/food/admin/customer-segments/notify",
        { userIds: [...selected], ...composer },
        { contextModule: "admin" }
      )
      toast.success(res?.data?.message || "Sent")
      setComposer(null)
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to send")
    } finally {
      setSending(false)
    }
  }

  const act = async (c, action) => {
    try {
      if (action === "block") await adminAPI.updateCustomerStatus(c.userId, !c.isActive)
      if (action === "cod") await adminAPI.updateCustomerCodStatus(c.userId, !c.isCodBlocked)
      toast.success("Updated")
      load()
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed")
    }
  }

  const pages = data.pagination?.pages || 1

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Segments</h1>
          <p className="text-sm text-slate-500">
            Reputed customers ({rules.data?.reputedMinOrders ?? 15}+ delivered orders) get special and Diamond offers; frequent cancellers
            ({rules.data?.frequentCancellerMinCancels ?? 3}+ cancellations) can be warned, COD-blocked or blocked.
          </p>
        </div>
        <button onClick={() => setShowRules((s) => !s)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold">
          <Settings2 className="w-4 h-4" /> Rules
        </button>
      </div>

      {showRules && rules.data && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 grid md:grid-cols-[1fr_1fr_auto] gap-4 items-end">
          <TextInput type="number" label="Reputed = delivered orders at least" value={rules.data.reputedMinOrders} onChange={(v) => rules.set("reputedMinOrders", v)} />
          <TextInput type="number" label="Frequent canceller = cancellations at least" value={rules.data.frequentCancellerMinCancels} onChange={(v) => rules.set("frequentCancellerMinCancels", v)} />
          <SaveBar onSave={async () => { if (await rules.save()) load() }} saving={rules.saving} dirty={rules.dirty} />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => { setType(t.id); setPage(1) }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${type === t.id ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200 text-slate-700"}`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          {type === "reputed" ? (
            <>
              <button onClick={() => openComposer("offer")} className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors text-white text-sm font-semibold">Send special offer</button>
              <button onClick={() => openComposer("diamond")} className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold">Send Diamond offer</button>
            </>
          ) : (
            <button onClick={() => openComposer("warning")} className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold">Send warning</button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-blue-600" /></div>
        ) : !data.items.length ? (
          <p className="py-16 text-center text-slate-500 text-sm">No customers match this rule yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="p-3 text-left"><input type="checkbox" checked={selected.size === data.items.length} onChange={toggleAll} /></th>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-right">Orders</th>
                <th className="p-3 text-right">Delivered</th>
                <th className="p-3 text-right">Cancelled</th>
                <th className="p-3 text-right">Cancel %</th>
                <th className="p-3 text-right">Spent</th>
                <th className="p-3 text-left">Last order</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((c) => {
                const id = String(c.userId)
                return (
                  <tr key={id} className="border-t border-slate-100">
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={selected.has(id)}
                        onChange={() => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })}
                      />
                    </td>
                    <td className="p-3">
                      <p className="font-semibold text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.phone}</p>
                    </td>
                    <td className="p-3 text-right">{c.totalOrders}</td>
                    <td className="p-3 text-right text-emerald-700 font-semibold">{c.delivered}</td>
                    <td className="p-3 text-right text-red-600 font-semibold">{c.cancelledByUser}</td>
                    <td className="p-3 text-right">{c.cancelRate}%</td>
                    <td className="p-3 text-right">₹{c.spent.toLocaleString("en-IN")}</td>
                    <td className="p-3 text-xs text-slate-500">{c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString("en-IN") : "-"}</td>
                    <td className="p-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => act(c, "cod")} className={`px-2 py-1 rounded text-xs font-semibold border ${c.isCodBlocked ? "border-emerald-300 text-emerald-700" : "border-amber-300 text-amber-700"}`}>
                          {c.isCodBlocked ? "Allow COD" : "Block COD"}
                        </button>
                        <button onClick={() => act(c, "block")} className={`px-2 py-1 rounded text-xs font-semibold border ${c.isActive ? "border-red-300 text-red-600" : "border-emerald-300 text-emerald-700"}`}>
                          {c.isActive ? "Block" : "Unblock"}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 && (
        <div className="flex justify-end gap-2">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded border text-sm disabled:opacity-40">Prev</button>
          <span className="px-2 py-1.5 text-sm">{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded border text-sm disabled:opacity-40">Next</button>
        </div>
      )}

      {composer && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Send to {selected.size} customer(s)</h3>
              <button onClick={() => setComposer(null)}><X className="w-5 h-5" /></button>
            </div>
            <TextInput label="Title" value={composer.title} onChange={(v) => setComposer({ ...composer, title: v })} />
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Message (mention the coupon code you created in Coupons)</span>
              <textarea rows={4} value={composer.message} onChange={(e) => setComposer({ ...composer, message: e.target.value })} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            </label>
            <button onClick={send} disabled={sending} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors text-white font-semibold disabled:opacity-60">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send notification
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
