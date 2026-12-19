import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import apiClient from "@food/api"
import { Card, Tabs, TextInput } from "@food/components/admin/cms/CmsFields"

/**
 * Admin > Promotions > Partner Offers & Charges:
 *  - restaurants' own offer requests (approve with the % customers see, or reject)
 *  - paid promotions (plans: Partner Onboarding & Rules)
 *  - money deducted from restaurants / delivery partners (cancellations, food quality, no-show)
 */
const TABS = [
  { id: "offers", label: "Restaurant offers" },
  { id: "promotions", label: "Promotions" },
  { id: "charges", label: "Partner charges" },
]
const KINDS = {
  late_cancel: "Restaurant late cancel",
  food_quality: "Food quality (restaurant)",
  rider_cancel: "Rider cancelled after accepting",
  rider_no_show: "Rider no-show",
  promotion: "Promotion plan",
  other: "Other (restaurant)",
}
const opts = { contextModule: "admin" }
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`
const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-")
const fail = (e, text) => toast.error(e?.response?.data?.message || text)

function useList(url, params) {
  const [data, setData] = useState(null)
  const key = JSON.stringify(params || {})
  const load = useCallback(async () => {
    try {
      const res = await apiClient.get(url, { ...opts, params: JSON.parse(key) })
      setData(res?.data?.data ?? [])
    } catch (e) {
      fail(e, "Failed to load")
      setData((d) => d ?? [])
    }
  }, [url, key])
  useEffect(() => {
    load()
  }, [load])
  return [data, load]
}

const Loading = () => (
  <div className="py-20 flex justify-center">
    <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
  </div>
)
const Empty = ({ children }) => <p className="py-14 text-center text-sm text-slate-500">{children}</p>
const Btn = ({ tone = "border-slate-200 text-slate-700", ...p }) => (
  <button type="button" {...p} className={`px-3 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-50 ${tone}`} />
)

function Offers() {
  const [rows, load] = useList("/food/admin/growth/offer-requests")
  const [pct, setPct] = useState({})
  const [busy, setBusy] = useState("")
  const review = async (r, body) => {
    setBusy(r._id)
    try {
      await apiClient.post(`/food/admin/growth/offer-requests/${r._id}/review`, body, opts)
      toast.success(body.action === "reject" ? "Offer rejected" : "Offer is live")
      await load()
    } catch (e) {
      fail(e, "Failed")
    } finally {
      setBusy("")
    }
  }
  if (!rows) return <Loading />
  if (!rows.length) return <Empty>No offers from restaurants yet.</Empty>
  return (
    <div className="space-y-3">
      {rows.map((r) => {
        const shown = pct[r._id] ?? r.restaurantPercent
        const diff = Number(shown) - r.restaurantPercent
        return (
          <Card key={r._id}>
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900">
                  {r.restaurantId?.restaurantName || "Restaurant"} · <span className="font-mono">{r.couponCode}</span>
                </p>
                <p className="text-sm text-slate-600">
                  Restaurant gives {r.restaurantPercent}%{r.maxDiscount ? ` up to ${money(r.maxDiscount)}` : ""}
                  {r.minOrderValue ? ` · min order ${money(r.minOrderValue)}` : ""}
                  {r.endDate ? ` · till ${day(r.endDate)}` : ""}
                </p>
                {r.status === "approved" && <p className="text-sm text-emerald-700">Approved · customers see {r.customerPercent}%</p>}
                {r.status === "rejected" && <p className="text-sm text-red-600">Rejected{r.rejectionReason ? `: ${r.rejectionReason}` : ""}</p>}
              </div>
              {r.status === "pending" && (
                <div className="flex flex-wrap items-end gap-2">
                  <div className="w-44">
                    <TextInput type="number" label="Customers see (%)" value={shown} onChange={(v) => setPct((p) => ({ ...p, [r._id]: v }))} />
                  </div>
                  <Btn
                    tone="border-emerald-600 bg-emerald-600 text-white"
                    disabled={busy === r._id || !(Number(shown) >= 1 && Number(shown) <= 100)}
                    onClick={() => review(r, { action: "approve", customerPercent: Number(shown) })}
                  >
                    Approve
                  </Btn>
                  <Btn
                    tone="border-red-300 text-red-600"
                    disabled={busy === r._id}
                    onClick={() => {
                      const reason = window.prompt("Reason for rejecting (the restaurant sees it)")
                      if (reason !== null) review(r, { action: "reject", reason })
                    }}
                  >
                    Reject
                  </Btn>
                  {diff !== 0 && Number.isFinite(diff) && (
                    <p className="basis-full text-xs text-slate-500">
                      {diff > 0 ? `Foodie pays the extra ${diff}%.` : `Foodie keeps the ${-diff}% difference.`} The restaurant still gives {r.restaurantPercent}%.
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function Promotions() {
  const [rows, load] = useList("/food/admin/growth/promotions")
  if (!rows) return <Loading />
  if (!rows.length) return <Empty>No restaurant has bought a promotion yet. Plans are set in Partner Onboarding & Rules.</Empty>
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500 text-left">
          <tr>{["Restaurant", "Plan", "Price", "From", "Till", "Status", ""].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const running = r.status === "active" && new Date(r.endAt) > new Date()
            return (
              <tr key={r._id} className="border-t border-slate-100">
                <td className="p-3 font-semibold">{r.restaurantId?.restaurantName || "-"}</td>
                <td className="p-3">{r.planName}</td>
                <td className="p-3">{money(r.price)}</td>
                <td className="p-3">{day(r.startAt)}</td>
                <td className="p-3">{day(r.endAt)}</td>
                <td className="p-3">{r.status === "stopped" ? "Stopped" : running ? "Running" : "Ended"}</td>
                <td className="p-3">
                  {running && (
                    <Btn
                      tone="border-red-300 text-red-600"
                      onClick={async () => {
                        if (!window.confirm("Stop this promotion? The price is not returned automatically; waive its charge to return it.")) return
                        try {
                          await apiClient.post(`/food/admin/growth/promotions/${r._id}/stop`, {}, opts)
                          load()
                        } catch (e) {
                          fail(e, "Failed")
                        }
                      }}
                    >
                      Stop
                    </Btn>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

const EMPTY = { orderId: "", kind: "food_quality", amount: "", note: "" }

function Charges() {
  const [type, setType] = useState("")
  const [page, setPage] = useState(1)
  const [data, load] = useList("/food/admin/growth/charges", { partnerType: type, page })
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const items = data?.items || []
  const pages = data?.pagination?.pages || 1

  const add = async () => {
    setBusy(true)
    try {
      await apiClient.post("/food/admin/growth/charges", { ...form, amount: Number(form.amount) || 0 }, opts)
      toast.success("Charge added")
      setForm(EMPTY)
      load()
    } catch (e) {
      fail(e, "Failed to add")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card title="Add a deduction" subtitle="After checking the customer's photo / video proof. Leave the amount empty to use the rule from Partner Onboarding & Rules.">
        <div className="grid md:grid-cols-5 gap-3 items-end">
          <TextInput label="Order ID" value={form.orderId} onChange={(v) => setForm({ ...form, orderId: v })} placeholder="FOD-..." />
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Reason</span>
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
              {["food_quality", "rider_no_show", "rider_cancel", "other"].map((k) => <option key={k} value={k}>{KINDS[k]}</option>)}
            </select>
          </label>
          <TextInput type="number" label="Amount (₹)" value={form.amount} onChange={(v) => setForm({ ...form, amount: v })} placeholder="From rule" />
          <TextInput label="Note (partner sees it)" value={form.note} onChange={(v) => setForm({ ...form, note: v })} />
          <button type="button" onClick={add} disabled={busy || !form.orderId.trim()} className="h-10 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-50">
            Deduct
          </button>
        </div>
      </Card>

      <div className="flex gap-2">
        {[["", "All"], ["RESTAURANT", "Restaurants"], ["DELIVERY_PARTNER", "Delivery partners"]].map(([id, label]) => (
          <Btn key={id} tone={type === id ? "bg-slate-900 text-white border-slate-900" : undefined} onClick={() => { setType(id); setPage(1) }}>{label}</Btn>
        ))}
      </div>

      {!data ? (
        <Loading />
      ) : !items.length ? (
        <Empty>No charges yet.</Empty>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 text-left">
              <tr>{["Partner", "Reason", "Order", "Amount", "Date", ""].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id} className="border-t border-slate-100">
                  <td className="p-3"><p className="font-semibold">{c.partner?.name || "-"}</p><p className="text-xs text-slate-500">{c.partner?.phone}</p></td>
                  <td className="p-3">{KINDS[c.kind] || c.kind}{c.note && <p className="text-xs text-slate-500">{c.note}</p>}</td>
                  <td className="p-3 font-mono text-xs">{c.orderNo || "-"}</td>
                  <td className={`p-3 font-semibold ${c.status === "waived" ? "line-through text-slate-400" : ""}`}>{money(c.amount)}</td>
                  <td className="p-3">{day(c.createdAt)}</td>
                  <td className="p-3">
                    <Btn
                      onClick={async () => {
                        try {
                          await apiClient.patch(`/food/admin/growth/charges/${c._id}`, { status: c.status === "waived" ? "applied" : "waived" }, opts)
                          load()
                        } catch (e) {
                          fail(e, "Failed")
                        }
                      }}
                    >
                      {c.status === "waived" ? "Apply again" : "Waive"}
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="flex justify-end items-center gap-2 text-sm">
          <Btn disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Btn>
          {page} / {pages}
          <Btn disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Btn>
        </div>
      )}
    </div>
  )
}

export default function PartnerGrowth() {
  const [tab, setTab] = useState("offers")
  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h1 className="text-2xl font-bold text-slate-900">Partner Offers & Charges</h1>
        <p className="text-sm text-slate-500">Approve restaurants&apos; own offers, see paid promotions, and manage deductions from restaurants and delivery partners.</p>
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "offers" ? <Offers /> : tab === "promotions" ? <Promotions /> : <Charges />}
    </div>
  )
}
