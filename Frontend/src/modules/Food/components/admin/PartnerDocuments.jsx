import { useEffect, useState } from "react"
import apiClient from "@food/api"

const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "")

function Doc({ label, url }) {
  if (!url) return null
  return (
    <a href={url} target="_blank" rel="noreferrer" className="block">
      <img src={url} alt={label} loading="lazy" className="w-full h-28 object-cover rounded-lg border border-slate-200" />
      <span className="text-xs font-medium text-slate-600">{label}</span>
    </a>
  )
}

/**
 * Documents added with the new onboarding fields (outside photo, owner Aadhaar, bank proof / insurance, alternate
 * number), shown in the join-request details. `type`: "restaurant" | "delivery".
 */
export default function PartnerDocuments({ type, id }) {
  const [d, setD] = useState(null)
  useEffect(() => {
    if (!id) return undefined
    let alive = true
    setD(null)
    apiClient
      .get(`/food/admin/growth/${type}-documents/${id}`, { contextModule: "admin" })
      .then((r) => alive && setD(r?.data?.data || null))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [type, id])
  if (!d) return null

  const facts =
    type === "restaurant"
      ? [
          ["Owner Aadhaar number", d.ownerAadhaarNumber],
          ["Dine-in table reservations", d.dineInRequested ? "Requested" : ""],
        ]
      : [
          ["Alternate number", d.alternatePhone],
          ["Insurance company", d.insuranceCompany],
          ["Policy number", d.insurancePolicyNumber],
          ["Insurance expiry", day(d.insuranceExpiry)],
        ]
  const docs =
    type === "restaurant"
      ? [
          ["Front photo with board", d.frontPhoto],
          ["Owner Aadhaar card", d.ownerAadhaarImage],
          ["Cancelled cheque / passbook", d.bankProofImage],
          ...(d.otherPhotos || []).map((u, i) => [`Photo ${i + 1}`, u]),
        ]
      : [["Insurance copy", d.insurancePhoto]]
  const shownFacts = facts.filter(([, v]) => v)
  const shownDocs = docs.filter(([, u]) => u)
  const [lng, lat] = d.gps || []
  if (!shownFacts.length && !shownDocs.length && lat == null) return null

  return (
    <div className="mt-6 pt-6 border-t border-slate-200">
      <h3 className="text-base font-semibold text-slate-900 mb-3">Additional details</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        {shownFacts.map(([k, v]) => (
          <div key={k}>
            <p className="text-xs text-slate-500">{k}</p>
            <p className="font-medium text-slate-900">{v}</p>
          </div>
        ))}
        {lat != null && (
          <div>
            <p className="text-xs text-slate-500">GPS location</p>
            <a href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noreferrer" className="font-medium text-blue-600">
              {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)} (open map)
            </a>
          </div>
        )}
      </div>
      {shownDocs.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          {shownDocs.map(([k, u], i) => (
            <Doc key={`${k}-${i}`} label={k} url={u} />
          ))}
        </div>
      )}
    </div>
  )
}
