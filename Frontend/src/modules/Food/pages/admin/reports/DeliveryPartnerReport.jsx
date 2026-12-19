import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2, Download, Search, Star } from "lucide-react"
import apiClient from "@food/api"

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`

/** Admin > Reports > Delivery Partner Report (per rider orders, earnings, COD, rating). */
export default function DeliveryPartnerReport() {
  const [filters, setFilters] = useState({ from: "", to: "", search: "" })
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], summary: {}, pagination: {} })
  const [loading, setLoading] = useState(true)

  const load = async (p = page, limit = 20) => {
    const res = await apiClient.get("/food/admin/reports/delivery-partners", {
      params: { ...filters, page: p, limit },
      contextModule: "admin",
    })
    return res?.data?.data || { items: [] }
  }

  const refresh = async () => {
    setLoading(true)
    try {
      setData(await load())
    } catch {
      toast.error("Failed to load report")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [page])

  const exportCsv = async () => {
    try {
      const all = await load(1, 500)
      const head = ["Name", "Phone", "Vehicle", "Orders", "Delivered", "Cancelled", "Completion %", "Earnings", "Cash collected", "Avg rating"]
      const rows = all.items.map((r) => [r.name, r.phone, r.vehicle, r.totalOrders, r.delivered, r.cancelled, r.completionRate, r.earnings, r.cashCollected, r.avgRating ?? ""])
      const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")
      const a = document.createElement("a")
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
      a.download = `delivery-partner-report-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
    } catch {
      toast.error("Export failed")
    }
  }

  const s = data.summary || {}
  const pages = data.pagination?.pages || 1

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-end gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900">Delivery Partner Report</h1>
          <p className="text-sm text-slate-500">Orders, earnings, cash collected and ratings for every delivery partner.</p>
        </div>
        <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input placeholder="Name or phone" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm" />
        </div>
        <button onClick={() => { setPage(1); refresh() }} className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">Apply</button>
        <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold"><Download className="w-4 h-4" /> CSV</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          ["Partners", s.partners],
          ["Orders", s.totalOrders],
          ["Delivered", s.delivered],
          ["Cancelled", s.cancelled],
          ["Earnings", money(s.earnings)],
          ["Cash collected", money(s.cashCollected)],
        ].map(([k, v]) => (
          <div key={k} className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">{k}</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{v ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-orange-500" /></div>
        ) : !data.items.length ? (
          <p className="py-16 text-center text-slate-500 text-sm">No delivery data for these filters.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="p-3 text-left">Partner</th>
                <th className="p-3 text-left">Vehicle</th>
                <th className="p-3 text-right">Orders</th>
                <th className="p-3 text-right">Delivered</th>
                <th className="p-3 text-right">Cancelled</th>
                <th className="p-3 text-right">Completion</th>
                <th className="p-3 text-right">Earnings</th>
                <th className="p-3 text-right">Cash collected</th>
                <th className="p-3 text-right">Rating</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((r) => (
                <tr key={String(r.partnerId)} className="border-t border-slate-100">
                  <td className="p-3"><p className="font-semibold text-slate-900">{r.name}</p><p className="text-xs text-slate-500">{r.phone}</p></td>
                  <td className="p-3 text-xs text-slate-600">{r.vehicle || "-"}</td>
                  <td className="p-3 text-right">{r.totalOrders}</td>
                  <td className="p-3 text-right text-emerald-700 font-semibold">{r.delivered}</td>
                  <td className="p-3 text-right text-red-600">{r.cancelled}</td>
                  <td className="p-3 text-right">{r.completionRate}%</td>
                  <td className="p-3 text-right font-semibold">{money(r.earnings)}</td>
                  <td className="p-3 text-right">{money(r.cashCollected)}</td>
                  <td className="p-3 text-right">
                    {r.avgRating ? (<span className="inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{r.avgRating} <span className="text-xs text-slate-400">({r.ratingCount})</span></span>) : "-"}
                  </td>
                </tr>
              ))}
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
    </div>
  )
}
