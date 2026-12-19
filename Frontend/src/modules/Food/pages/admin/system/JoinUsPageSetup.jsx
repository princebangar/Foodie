import { useState } from "react"
import { Loader2 } from "lucide-react"
import {
  Card, TextInput, TextArea, Toggle, Checkbox, ListEditor, Tabs, SaveBar, useAppConfigEditor, getIn,
} from "@food/components/admin/cms/CmsFields"

/**
 * Admin > Partner Onboarding & Rules (restaurant + delivery partner sign-up forms, OTP chain,
 * packaging charges, cancellation policies, promotion plans, restaurant FAQ).
 */
const TABS = [
  { id: "restaurant", label: "Restaurant onboarding", key: "restaurant_onboarding" },
  { id: "delivery", label: "Delivery onboarding", key: "delivery_onboarding" },
  { id: "rules", label: "OTP, packaging & cancellation", key: "partner_rules" },
  { id: "promotions", label: "Promotion plans", key: "promotions_config" },
]

function FieldsEditor({ fields, onChange }) {
  return (
    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
      {Object.entries(fields || {}).map(([k, f]) => (
        <div key={k} className="flex flex-col md:flex-row md:items-center gap-3 px-4 py-3">
          <input
            value={f.label || k}
            onChange={(e) => onChange(k, { ...f, label: e.target.value })}
            className="flex-1 border border-transparent hover:border-slate-200 focus:border-slate-300 rounded px-2 py-1 text-sm font-medium text-slate-800"
          />
          <div className="flex gap-5">
            <Checkbox label="Show" checked={f.enabled} onChange={(x) => onChange(k, { ...f, enabled: x, required: x ? f.required : false })} />
            <Checkbox label="Mandatory" checked={f.required} onChange={(x) => onChange(k, { ...f, required: x, enabled: x ? true : f.enabled })} />
          </div>
        </div>
      ))}
    </div>
  )
}

function PointsEditor({ value, onChange }) {
  return (
    <TextArea
      label="Policy points (one per line, shown in the partner app)"
      rows={6}
      value={(value || []).join("\n")}
      onChange={(x) => onChange(x.split("\n").map((l) => l.trim()).filter(Boolean))}
    />
  )
}

export default function JoinUsPageSetup() {
  const [tab, setTab] = useState("restaurant")
  const restaurant = useAppConfigEditor("restaurant_onboarding")
  const delivery = useAppConfigEditor("delivery_onboarding")
  const rules = useAppConfigEditor("partner_rules")
  const promos = useAppConfigEditor("promotions_config")
  const editor = { restaurant, delivery, rules, promotions: promos }[tab]
  const { data, set } = editor
  const v = (p) => getIn(data, p)

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Partner Onboarding & Rules</h1>
          <p className="text-sm text-slate-500">Control what restaurants and delivery partners fill in while joining, and the rules shown in their apps.</p>
        </div>
        <SaveBar onSave={editor.save} saving={editor.saving} dirty={editor.dirty} onReset={editor.resetDefaults} />
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {editor.loading || !data ? (
        <div className="py-24 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>
      ) : (
        <>
          {tab === "restaurant" && (
            <>
              <Card title="Form fields" subtitle="Step 1: address + live GPS. Step 2: photos, cuisine, dine-in / takeaway. Step 3: owner Aadhaar, PAN, bank proof.">
                <FieldsEditor fields={v("fields")} onChange={(k, f) => set(`fields.${k}`, f)} />
              </Card>
              <Card title="Cuisines" subtitle="List the restaurant can choose from in Step 2.">
                <div className="grid md:grid-cols-2 gap-4">
                  <TextInput type="number" label="Max cuisines a restaurant can pick" value={v("maxCuisines")} onChange={(x) => set("maxCuisines", x)} />
                  <TextInput type="number" label="Max other restaurant photos" value={v("maxOtherPhotos")} onChange={(x) => set("maxOtherPhotos", x)} />
                </div>
                <TextArea
                  label="Cuisines (one per line)"
                  rows={10}
                  value={(v("cuisines") || []).join("\n")}
                  onChange={(x) => set("cuisines", x.split("\n").map((l) => l.trim()).filter(Boolean))}
                />
              </Card>
            </>
          )}

          {tab === "delivery" && (
            <Card title="Delivery partner form fields" subtitle="Alternate number, documents and insurance. Tick Mandatory to make a field required.">
              <FieldsEditor fields={v("fields")} onChange={(k, f) => set(`fields.${k}`, f)} />
            </Card>
          )}

          {tab === "rules" && (
            <>
              <Card title="Internal OTP chain" subtitle="Restaurant hands food only after the right OTP; delivery completes only with the customer's OTP.">
                <Toggle label="Takeaway: customer shows OTP to the restaurant" checked={v("otp.takeawayPickupOtp")} onChange={(x) => set("otp.takeawayPickupOtp", x)} />
                <Toggle label="Pickup: restaurant shows a code, the delivery partner must enter it to pick up" hint="Switch on only after partners have the new app version: older delivery apps cannot enter the code." checked={v("otp.riderPickupOtp")} onChange={(x) => set("otp.riderPickupOtp", x)} />
                <Toggle label="Delivery: customer gives OTP to the delivery partner" checked={v("otp.customerDeliveryOtp")} onChange={(x) => set("otp.customerDeliveryOtp", x)} />
              </Card>
              <Card title="Packaging charges">
                <Toggle label="Allow restaurants to add packaging charges" checked={v("packagingCharges.enabled")} onChange={(x) => set("packagingCharges.enabled", x)} />
                <TextInput type="number" label="Maximum packaging charge per order (₹)" value={v("packagingCharges.maxAmount")} onChange={(x) => set("packagingCharges.maxAmount", x)} />
              </Card>
              <Card title="Restaurant cancellation policy">
                <Toggle label="Show to restaurants" checked={v("restaurantCancellation.enabled")} onChange={(x) => set("restaurantCancellation.enabled", x)} />
                <div className="grid md:grid-cols-4 gap-4">
                  <TextInput type="number" label="Free window after accepting (min)" value={v("restaurantCancellation.freeWindowMinutes")} onChange={(x) => set("restaurantCancellation.freeWindowMinutes", x)} />
                  <TextInput type="number" label="Charge (% of order)" value={v("restaurantCancellation.chargeValue")} onChange={(x) => set("restaurantCancellation.chargeValue", x)} />
                  <TextInput type="number" label="Minimum charge (₹)" value={v("restaurantCancellation.minCharge")} onChange={(x) => set("restaurantCancellation.minCharge", x)} />
                  <TextInput type="number" label="Bad food deduction (% of order)" value={v("restaurantCancellation.foodQualityDeductionPercent")} onChange={(x) => set("restaurantCancellation.foodQualityDeductionPercent", x)} />
                </div>
                <PointsEditor value={v("restaurantCancellation.points")} onChange={(x) => set("restaurantCancellation.points", x)} />
              </Card>
              <Card title="Delivery partner cancellation policy">
                <Toggle label="Show to delivery partners" checked={v("deliveryCancellation.enabled")} onChange={(x) => set("deliveryCancellation.enabled", x)} />
                <div className="grid md:grid-cols-2 gap-4">
                  <TextInput type="number" label="Cancel after accepting (₹)" value={v("deliveryCancellation.chargeAmount")} onChange={(x) => set("deliveryCancellation.chargeAmount", x)} />
                  <TextInput type="number" label="No-show charge (₹)" value={v("deliveryCancellation.noShowChargeAmount")} onChange={(x) => set("deliveryCancellation.noShowChargeAmount", x)} />
                </div>
                <PointsEditor value={v("deliveryCancellation.points")} onChange={(x) => set("deliveryCancellation.points", x)} />
              </Card>
            </>
          )}

          {tab === "promotions" && (
            <Card title="Restaurant promotion plans" subtitle="Restaurants buy a plan to show first in the customer app (Best deals / top of list).">
              <Toggle label="Promotions enabled" checked={v("enabled")} onChange={(x) => set("enabled", x)} />
              <Toggle label="Restaurants can submit their own offers (admin approves and sets the % shown)" checked={v("offerRequestsEnabled")} onChange={(x) => set("offerRequestsEnabled", x)} />
              <ListEditor
                items={v("plans")}
                onChange={(x) => set("plans", x)}
                addLabel="Add plan"
                newItem={() => ({ id: Math.random().toString(36).slice(2, 8), name: "", days: 1, price: 30, enabled: true })}
                itemTitle={(p) => p?.name || "Plan"}
                renderItem={(p, up) => (
                  <div className="grid md:grid-cols-4 gap-3 items-end">
                    <TextInput label="Name" value={p.name} onChange={(x) => up({ name: x })} />
                    <TextInput type="number" label="Days" value={p.days} onChange={(x) => up({ days: x })} />
                    <TextInput type="number" label="Price (₹)" value={p.price} onChange={(x) => up({ price: x })} />
                    <Toggle label="Active" checked={p.enabled !== false} onChange={(x) => up({ enabled: x })} />
                  </div>
                )}
              />
            </Card>
          )}
        </>
      )}
    </div>
  )
}
