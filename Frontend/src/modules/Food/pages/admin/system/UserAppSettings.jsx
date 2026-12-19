import { useState } from "react"
import { Loader2 } from "lucide-react"
import {
  Card, TextInput, TextArea, Toggle, ListEditor, Tabs, SaveBar, useAppConfigEditor, getIn,
} from "@food/components/admin/cms/CmsFields"

const TABS = [
  { id: "login", label: "Login" },
  { id: "quick", label: "Quick filters row" },
  { id: "sheet", label: "Filters & sorting" },
  { id: "checkout", label: "Feeding India & Tip" },
  { id: "profile", label: "Profile, gift cards & ratings" },
]

const numList = (arr) => (arr || []).join(", ")
const parseNums = (s) => String(s).split(/[,\s]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0)

/** Admin > User App Settings (customer app behaviour that admin controls). */
export default function UserAppSettings() {
  const [tab, setTab] = useState("login")
  const ed = useAppConfigEditor("user_app_cms")
  const { data, set } = ed
  const v = (p) => getIn(data, p)

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User App Settings</h1>
          <p className="text-sm text-slate-500">Login countries, filters, Feeding India, tips, gift cards and ratings in the customer app. Banners and videos are in Landing Page Management &gt; Hero Banners.</p>
        </div>
        <SaveBar onSave={ed.save} saving={ed.saving} dirty={ed.dirty} onReset={ed.resetDefaults} />
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {ed.loading || !data ? (
        <div className="py-24 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>
      ) : (
        <>
          {tab === "login" && (
            <Card title="Login screen">
              <Toggle label="Show country picker" checked={v("login.showCountryPicker")} onChange={(x) => set("login.showCountryPicker", x)} />
              <Toggle label="Show 'Remember my login'" checked={v("login.showRememberMe")} onChange={(x) => set("login.showRememberMe", x)} />
              <Toggle label="'Remember my login' ticked by default" checked={v("login.rememberMeDefault")} onChange={(x) => set("login.rememberMeDefault", x)} />
              <TextInput label="Default country code (e.g. IN)" value={v("login.defaultCountry")} onChange={(x) => set("login.defaultCountry", String(x).toUpperCase())} />
              <ListEditor
                items={v("login.countries")}
                onChange={(x) => set("login.countries", x)}
                addLabel="Add country"
                newItem={{ code: "", name: "", dial: "+", flag: "", digits: 10, enabled: true }}
                itemTitle={(c) => `${c?.flag || ""} ${c?.name || "Country"} ${c?.dial || ""}`}
                renderItem={(c, up) => (
                  <div className="grid md:grid-cols-6 gap-3 items-end">
                    <TextInput label="Flag" value={c.flag} onChange={(x) => up({ flag: x })} />
                    <TextInput label="Name" value={c.name} onChange={(x) => up({ name: x })} />
                    <TextInput label="Code" value={c.code} onChange={(x) => up({ code: String(x).toUpperCase() })} />
                    <TextInput label="Dial code" value={c.dial} onChange={(x) => up({ dial: x })} />
                    <TextInput type="number" label="Phone digits" value={c.digits} onChange={(x) => up({ digits: x })} />
                    <Toggle label="Enabled" checked={c.enabled !== false} onChange={(x) => up({ enabled: x })} />
                  </div>
                )}
              />
            </Card>
          )}

          {tab === "quick" && (
            <Card title="Quick filter chips" subtitle="Row under the categories (Under 30 mins, Pure Veg, Rating 4.0+, New to you, Great offers...). Reorder, rename or hide.">
              <Toggle label="Show quick filter row" checked={v("quickFilters.enabled")} onChange={(x) => set("quickFilters.enabled", x)} />
              <ListEditor
                items={v("quickFilters.items")}
                onChange={(x) => set("quickFilters.items", x)}
                addLabel="Add chip"
                newItem={{ id: "under30", label: "", enabled: true }}
                itemTitle={(c) => c?.label || c?.id}
                renderItem={(c, up) => (
                  <div className="grid md:grid-cols-3 gap-3 items-end">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">Filter</span>
                      <select value={c.id} onChange={(e) => up({ id: e.target.value })} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                        {["under30", "under45", "pureVeg", "rating4", "rating35", "newToYou", "greatOffers", "previouslyOrdered", "priceUnder200", "noPackaging"].map((id) => (
                          <option key={id} value={id}>{id}</option>
                        ))}
                      </select>
                    </label>
                    <TextInput label="Label" value={c.label} onChange={(x) => up({ label: x })} />
                    <Toggle label="Visible" checked={c.enabled !== false} onChange={(x) => up({ enabled: x })} />
                  </div>
                )}
              />
            </Card>
          )}

          {tab === "sheet" && (
            <Card title="Filters and sorting sheet" subtitle="Groups on the left (Sort By, Time, Rating, Dish Price, Trust Markers, Collections), options on the right.">
              <Toggle label="Show Filters button" checked={v("filterSheet.enabled")} onChange={(x) => set("filterSheet.enabled", x)} />
              <ListEditor
                items={v("filterSheet.groups")}
                onChange={(x) => set("filterSheet.groups", x)}
                addLabel="Add group"
                newItem={() => ({ id: `g${Date.now()}`, title: "New group", enabled: true, type: "multi", options: [] })}
                itemTitle={(g) => g?.title}
                renderItem={(g, up) => (
                  <div className="space-y-3">
                    <div className="grid md:grid-cols-3 gap-3 items-end">
                      <TextInput label="Group title" value={g.title} onChange={(x) => up({ title: x })} />
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Selection</span>
                        <select value={g.type} onChange={(e) => up({ type: e.target.value })} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                          <option value="single">Pick one</option>
                          <option value="multi">Pick many</option>
                        </select>
                      </label>
                      <Toggle label="Visible" checked={g.enabled !== false} onChange={(x) => up({ enabled: x })} />
                    </div>
                    <ListEditor
                      items={g.options}
                      onChange={(x) => up({ options: x })}
                      addLabel="Add option"
                      newItem={{ id: "", label: "", enabled: true }}
                      itemTitle={(o) => o?.label || o?.id}
                      renderItem={(o, upO) => (
                        <div className="grid md:grid-cols-3 gap-3 items-end">
                          <TextInput label="Filter id" hint="relevance, rating, deliveryTime, costLow, costHigh, distance, under30, under45, rating35, rating4, rating45, priceUnder200, price200to350, priceAbove350, pureVeg, noPackaging, previouslyOrdered, newToYou, greatOffers" value={o.id} onChange={(x) => upO({ id: x })} />
                          <TextInput label="Label" value={o.label} onChange={(x) => upO({ label: x })} />
                          <Toggle label="Visible" checked={o.enabled !== false} onChange={(x) => upO({ enabled: x })} />
                        </div>
                      )}
                    />
                  </div>
                )}
              />
            </Card>
          )}

          {tab === "checkout" && (
            <>
              <Card title="Feeding India (donation at checkout)">
                <Toggle label="Show in cart" checked={v("feedingIndia.enabled")} onChange={(x) => set("feedingIndia.enabled", x)} />
                <TextInput label="Title" value={v("feedingIndia.title")} onChange={(x) => set("feedingIndia.title", x)} />
                <TextArea label="Description" value={v("feedingIndia.description")} onChange={(x) => set("feedingIndia.description", x)} />
                <TextInput label="Amounts (₹, comma separated)" value={numList(v("feedingIndia.amounts"))} onChange={(x) => set("feedingIndia.amounts", parseNums(x))} />
              </Card>
              <Card title="Tip your delivery partner">
                <Toggle label="Show in cart (delivery orders)" checked={v("tipping.enabled")} onChange={(x) => set("tipping.enabled", x)} />
                <TextInput label="Title" value={v("tipping.title")} onChange={(x) => set("tipping.title", x)} />
                <TextArea label="Description" value={v("tipping.description")} onChange={(x) => set("tipping.description", x)} />
                <TextInput label="Amounts (₹, comma separated)" value={numList(v("tipping.amounts"))} onChange={(x) => set("tipping.amounts", parseNums(x))} />
              </Card>
            </>
          )}

          {tab === "profile" && (
            <>
              <Card title="Profile menu">
                <Toggle label="Send feedback" checked={v("profile.showSendFeedback")} onChange={(x) => set("profile.showSendFeedback", x)} />
                <Toggle label="Notification settings (on / off)" checked={v("profile.showNotificationSettings")} onChange={(x) => set("profile.showNotificationSettings", x)} />
                <Toggle label="Gift cards & rewards" checked={v("profile.showGiftCards")} onChange={(x) => set("profile.showGiftCards", x)} />
                <Toggle label="Dining section (Dining help, Your bookings, My deals)" checked={v("profile.showDiningSection")} onChange={(x) => set("profile.showDiningSection", x)} />
              </Card>
              <Card title="Gift cards & rewards">
                <Toggle label="Gift cards enabled" checked={v("giftCards.enabled")} onChange={(x) => set("giftCards.enabled", x)} />
                <TextInput label="Gift card amounts (₹)" value={numList(v("giftCards.amounts"))} onChange={(x) => set("giftCards.amounts", parseNums(x))} />
                <div className="grid md:grid-cols-2 gap-4">
                  <TextInput type="number" label="Max rewards a user can transfer (₹)" value={v("giftCards.maxRewardTransfer")} onChange={(x) => set("giftCards.maxRewardTransfer", x)} />
                  <TextInput type="number" label="Gift card validity (days)" value={v("giftCards.validityDays")} onChange={(x) => set("giftCards.validityDays", x)} />
                </div>
              </Card>
              <Card title="Ratings after delivery">
                <Toggle label="Ask for ratings after delivery" checked={v("ratings.enabled")} onChange={(x) => set("ratings.enabled", x)} />
                <Toggle label="Rate delivery partner" checked={v("ratings.askDelivery")} onChange={(x) => set("ratings.askDelivery", x)} />
                <Toggle label="Rate the Foodie app" checked={v("ratings.askApp")} onChange={(x) => set("ratings.askApp", x)} />
                <TextInput label="Google Business review link (offered to every customer after rating the app)" value={v("ratings.googleReviewUrl")} onChange={(x) => set("ratings.googleReviewUrl", x)} />
              </Card>
            </>
          )}
        </>
      )}
    </div>
  )
}
