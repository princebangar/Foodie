import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { CheckCircle2, Loader2, Mail, Phone, RotateCcw, Trash2 } from "lucide-react"
import { adminAPI } from "@food/api"
import { Card } from "./CmsFields"

const FILTERS = [
  { id: "", label: "All" },
  { id: "new", label: "New" },
  { id: "done", label: "Done" },
]

/** Messages sent from the website's Contact form. */
export default function ContactMessages() {
  const [filter, setFilter] = useState("")
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [busyId, setBusyId] = useState("")

  const load = useCallback(async () => {
    try {
      const res = await adminAPI.getContactMessages({ page, status: filter || undefined })
      setData(res?.data?.data || { items: [] })
    } catch (e) {
      setData({ items: [] })
      toast.error(e?.response?.data?.message || "Failed to load messages")
    }
  }, [page, filter])

  useEffect(() => {
    load()
  }, [load])

  const run = async (id, request, success) => {
    setBusyId(id)
    try {
      await request()
      toast.success(success)
      await load()
    } catch (e) {
      toast.error(e?.response?.data?.message || "Something went wrong")
    } finally {
      setBusyId("")
    }
  }

  return (
    <Card
      title="Messages"
      subtitle="Sent from the Contact form on the website."
      right={
        <div className="flex gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id)
                setPage(1)
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${filter === f.id ? "bg-emerald-700 border-emerald-700 text-white" : "border-slate-200 text-slate-600"}`}
            >
              {f.label}
              {f.id === "new" && data?.unread ? ` (${data.unread})` : ""}
            </button>
          ))}
        </div>
      }
    >
      {!data ? (
        <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-orange-500" /></div>
      ) : !data.items?.length ? (
        <p className="py-12 text-center text-sm text-slate-500">No messages yet.</p>
      ) : (
        <div className="space-y-3">
          {data.items.map((m) => (
            <div key={m._id} className={`rounded-xl border p-4 ${m.status === "new" ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{m.name}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 mt-0.5">
                    {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {m.phone}</a>}
                    {m.email && <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {m.email}</a>}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {new Date(m.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  <button
                    type="button"
                    disabled={busyId === m._id}
                    onClick={() => run(m._id, () => adminAPI.updateContactMessage(m._id, m.status === "new" ? "done" : "new"), "Updated")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 disabled:opacity-50"
                  >
                    {m.status === "new" ? <><CheckCircle2 className="w-3.5 h-3.5" /> Mark done</> : <><RotateCcw className="w-3.5 h-3.5" /> Mark new</>}
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    disabled={busyId === m._id}
                    onClick={() => window.confirm("Delete this message?") && run(m._id, () => adminAPI.deleteContactMessage(m._id), "Deleted")}
                    className="p-1.5 text-red-500 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700 whitespace-pre-wrap break-words">{m.message}</p>
            </div>
          ))}
          {data.pages > 1 && (
            <div className="flex items-center justify-center gap-3 text-sm">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">Previous</button>
              {page} / {data.pages}
              <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">Next</button>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
