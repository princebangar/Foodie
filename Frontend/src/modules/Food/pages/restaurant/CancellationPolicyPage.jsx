import { useEffect, useState } from "react"
import { AlertTriangle } from "lucide-react"
import { getPublicAppConfig } from "@food/api"
import CMSPage from "@food/components/user/CMSPage"
import useRestaurantBackNavigation from "@food/hooks/useRestaurantBackNavigation"

/** Charges from Admin > Partner Onboarding & Rules, same card as the restaurant app. */
function ChargesCard() {
  const [rules, setRules] = useState(null)
  useEffect(() => {
    let alive = true
    getPublicAppConfig("partner_rules")
      .then((d) => alive && setRules(d?.restaurantCancellation || null))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  if (!rules || rules.enabled === false) return null
  const stats = [
    ["Free cancel window", `${rules.freeWindowMinutes ?? 15} min`],
    ["Late cancel charge", `${rules.chargeValue ?? 0}% (min ₹${rules.minCharge ?? 0})`],
    ["Bad food (verified)", `${rules.foodQualityDeductionPercent ?? 0}% of order`],
  ]
  return (
    <section className="mb-8">
      <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-3">
        <AlertTriangle className="w-5 h-5 text-[#CB202D]" /> Charges that apply to you
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-red-100 bg-red-50 p-3">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-base font-extrabold text-red-700 mt-0.5">{value}</p>
          </div>
        ))}
      </div>
      <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700 marker:text-[#CB202D]">
        {(rules.points || []).map((point, i) => (
          <li key={i}>{point}</li>
        ))}
      </ul>
    </section>
  )
}

export default function CancellationPolicyPage() {
  const goBack = useRestaurantBackNavigation()
  return (
    <CMSPage
      endpoint="/food/pages/cancellation_restaurant"
      title="Cancellation & Refund Policy"
      module="RESTAURANT"
      goBack={goBack}
      fallbackPath="/food/restaurant"
      topContent={<ChargesCard />}
    />
  )
}
