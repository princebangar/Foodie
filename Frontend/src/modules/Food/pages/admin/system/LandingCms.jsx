import { useCallback, useEffect, useRef, useState } from "react"
import { Loader2, ExternalLink, Monitor, RefreshCw, Smartphone } from "lucide-react"
import {
  Card, TextInput, TextArea, Toggle, MediaUpload, ListEditor, Tabs, SaveBar, useAppConfigEditor, getIn,
} from "@food/components/admin/cms/CmsFields"
import LandingCmsTab from "@food/components/admin/cms/LandingCmsTabs"
import ContactMessages from "@food/components/admin/cms/ContactMessages"
import LoginPagesManagement from "./LoginPagesManagement"
import { PREVIEW_MESSAGE, PREVIEW_READY } from "../../../../../app/landing/useLandingCms"

const TABS = [
  { id: "theme", label: "Theme" },
  { id: "header", label: "Header" },
  { id: "hero", label: "Hero" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "howItWorks", label: "How it works" },
  { id: "audiences", label: "Audiences" },
  { id: "dining", label: "Dining" },
  { id: "vision", label: "Vision" },
  { id: "founders", label: "Founder" },
  { id: "journey", label: "Journey" },
  { id: "faq", label: "FAQ" },
  { id: "download", label: "Download app" },
  { id: "store", label: "Store links & QR" },
  { id: "contact", label: "Contact" },
  { id: "support", label: "Support" },
  { id: "footer", label: "Footer" },
  { id: "messages", label: "Messages" },
  { id: "appLogin", label: "App login screens" },
  { id: "adminLogin", label: "Admin login screen" },
]

// tabs that are not part of the landing_cms form (they save on their own)
const OWN_SAVE = ["messages", "appLogin"]

// section the preview scrolls to when a tab is opened
const PREVIEW_ANCHOR = {
  hero: "home", about: "features", services: "features", howItWorks: "how-it-works", audiences: "partner-restaurant",
  dining: "dining", vision: "vision", founders: "founders", journey: "journey", faq: "faq", download: "download",
  store: "download", contact: "contact-us", support: "contact-us", footer: "contact",
}

const uid = () => Math.random().toString(36).slice(2, 9)

export default function LandingCms() {
  const [tab, setTab] = useState("hero")
  const landing = useAppConfigEditor("landing_cms")
  const adminLogin = useAppConfigEditor("admin_login_cms")
  const frameRef = useRef(null)
  const [showPreview, setShowPreview] = useState(true)
  const [phone, setPhone] = useState(false)

  const editor = tab === "adminLogin" ? adminLogin : landing
  const { data, set } = editor
  const v = (p) => getIn(data, p)

  // The preview shows unsaved changes: the form is sent to the frame on every change
  const draft = landing.data
  const sendDraft = useCallback(() => {
    if (draft) frameRef.current?.contentWindow?.postMessage({ type: PREVIEW_MESSAGE, cms: draft }, window.location.origin)
  }, [draft])
  // sent 250 ms after typing stops: re-rendering the whole landing page in the frame on every key made typing lag
  useEffect(() => {
    const timer = setTimeout(sendDraft, 250)
    return () => clearTimeout(timer)
  }, [sendDraft])
  useEffect(() => {
    const onReady = (e) => {
      if (e.origin === window.location.origin && e.source === frameRef.current?.contentWindow && e.data?.type === PREVIEW_READY) sendDraft()
    }
    window.addEventListener("message", onReady)
    return () => window.removeEventListener("message", onReady)
  }, [sendDraft])

  const openTab = (id) => {
    setTab(id)
    // not scrollIntoView: that also scrolls the clipped box around the frame
    const win = frameRef.current?.contentWindow
    const el = win?.document.getElementById(PREVIEW_ANCHOR[id])
    if (el) win.scrollTo({ top: el.getBoundingClientRect().top + win.scrollY - 64, behavior: "instant" })
  }

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Landing Page</h1>
          <p className="text-sm text-slate-500">Everything on the public website (foodie.org.in) and the admin login screen is controlled here.</p>
        </div>
        {!OWN_SAVE.includes(tab) && <SaveBar
          onSave={editor.save}
          saving={editor.saving}
          dirty={editor.dirty}
          onReset={editor.resetDefaults}
          extra={
            <>
              <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap">
                <ExternalLink className="w-4 h-4" /> View site
              </a>
              <button type="button" onClick={() => setShowPreview((s) => !s)} className="hidden xl:inline-flex px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap">
                {showPreview ? "Hide preview" : "Show preview"}
              </button>
            </>
          }
        />}
      </div>

      <div className={`grid gap-5 ${showPreview ? "xl:grid-cols-[minmax(0,1fr)_480px]" : ""}`}>
        <div className="space-y-5 min-w-0">
          <Tabs tabs={TABS} active={tab} onChange={openTab} />

          {tab === "messages" ? (
            <ContactMessages />
          ) : tab === "appLogin" ? (
            <LoginPagesManagement />
          ) : editor.loading || !data ? (
            <div className="py-24 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
          ) : (
            <>
              <LandingCmsTab tab={tab} v={v} set={set} />

              {tab === "founders" && (
                <Card title="Founder & Co-Founder" subtitle="Each person is shown as a separate card with photo and paragraphs. A person appears on the website once the name is filled in.">
                  <Toggle label="Show Founder section" checked={v("founders.enabled")} onChange={(x) => set("founders.enabled", x)} />
                  <div className="grid md:grid-cols-2 gap-4">
                    <TextInput label="Small label" value={v("founders.label")} onChange={(x) => set("founders.label", x)} />
                    <TextInput label="Title" value={v("founders.title")} onChange={(x) => set("founders.title", x)} />
                  </div>
                  <TextInput label="Subtitle" value={v("founders.subtitle")} onChange={(x) => set("founders.subtitle", x)} />
                  <ListEditor
                    items={v("founders.people")}
                    onChange={(x) => set("founders.people", x)}
                    addLabel="Add person"
                    newItem={() => ({ id: uid(), enabled: true, name: "", role: "", photo: "", quote: "", bio: "" })}
                    itemTitle={(p) => p?.name || "Person"}
                    renderItem={(p, up) => (
                      <div className="space-y-3">
                        <Toggle label="Show this person" checked={p.enabled !== false} onChange={(x) => up({ enabled: x })} />
                        <div className="grid md:grid-cols-2 gap-3">
                          <TextInput label="Full name" value={p.name} onChange={(x) => up({ name: x })} />
                          <TextInput label="Designation" value={p.role} placeholder="Founder & Director" onChange={(x) => up({ role: x })} />
                        </div>
                        <MediaUpload label="Photo" value={p.photo} onChange={(url) => up({ photo: url })} />
                        <TextArea label="About (paragraphs, leave a blank line between paragraphs)" rows={6} value={p.bio} onChange={(x) => up({ bio: x })} />
                        <TextInput label="Quote (optional)" value={p.quote} onChange={(x) => up({ quote: x })} />
                      </div>
                    )}
                  />
                </Card>
              )}

              {tab === "store" && (
                <Card title="Store links" subtitle="Used by the download buttons, 'Apps For You' links and the QR code (/get-app). Leave empty to show 'coming soon'.">
                  <div className="flex gap-6">
                    <Toggle label="Show Google Play buttons" checked={v("storeLinks.showPlayStore")} onChange={(x) => set("storeLinks.showPlayStore", x)} />
                    <Toggle label="Show App Store buttons" checked={v("storeLinks.showAppStore")} onChange={(x) => set("storeLinks.showAppStore", x)} />
                  </div>
                  {["user", "restaurant", "delivery"].map((app) => (
                    <div key={app} className="grid md:grid-cols-2 gap-3">
                      <TextInput label={`${app} app - Play Store link`} value={v(`storeLinks.${app}.android`)} onChange={(x) => set(`storeLinks.${app}.android`, x)} />
                      <TextInput label={`${app} app - App Store link`} value={v(`storeLinks.${app}.ios`)} onChange={(x) => set(`storeLinks.${app}.ios`, x)} />
                    </div>
                  ))}
                </Card>
              )}

              {tab === "contact" && (
                <Card title="Contact Us" subtitle="Shown in the Contact section and the footer.">
                  <Toggle label="Show Contact section" checked={v("contact.enabled")} onChange={(x) => set("contact.enabled", x)} />
                  <Toggle label="Show message form" hint="Visitors can write to you. Read them in the Messages tab." checked={v("contact.formEnabled")} onChange={(x) => set("contact.formEnabled", x)} />
                  <div className="grid md:grid-cols-2 gap-4">
                    <TextInput label="Title" value={v("contact.title")} onChange={(x) => set("contact.title", x)} />
                    <TextInput label="Subtitle" value={v("contact.subtitle")} onChange={(x) => set("contact.subtitle", x)} />
                    <TextInput label="Contact person" value={v("contact.name")} onChange={(x) => set("contact.name", x)} />
                    <TextInput label="Cell number" value={v("contact.phone")} onChange={(x) => set("contact.phone", x)} />
                    <TextInput label="Email" value={v("contact.email")} onChange={(x) => set("contact.email", x)} />
                    <TextInput label="Working hours" value={v("contact.hours")} onChange={(x) => set("contact.hours", x)} />
                  </div>
                  <TextArea label="Address" value={v("contact.address")} onChange={(x) => set("contact.address", x)} />
                </Card>
              )}

              {tab === "support" && (
                <Card title="Support" subtitle="Support card next to Contact Us.">
                  <Toggle label="Show Support card" checked={v("support.enabled")} onChange={(x) => set("support.enabled", x)} />
                  <TextInput label="Title" value={v("support.title")} onChange={(x) => set("support.title", x)} />
                  <TextArea label="Text" value={v("support.text")} onChange={(x) => set("support.text", x)} />
                  <div className="grid md:grid-cols-2 gap-4">
                    <TextInput label="Phone" value={v("support.phone")} onChange={(x) => set("support.phone", x)} />
                    <TextInput label="WhatsApp" value={v("support.whatsapp")} onChange={(x) => set("support.whatsapp", x)} />
                    <TextInput label="Email" value={v("support.email")} onChange={(x) => set("support.email", x)} />
                    <TextInput label="Hours" value={v("support.hours")} onChange={(x) => set("support.hours", x)} />
                  </div>
                </Card>
              )}

              {tab === "footer" && (
                <Card title="Footer" subtitle="Add, remove, reorder columns and links. Link formats: #section, /page, https://..., app:restaurant or app:delivery (store link).">
                  <Toggle label="Show footer columns" checked={v("footer.enabled")} onChange={(x) => set("footer.enabled", x)} />
                  <TextArea label="Tagline" value={v("footer.tagline")} onChange={(x) => set("footer.tagline", x)} />
                  <div className="grid md:grid-cols-3 gap-4">
                    <TextInput label="Tagline highlight (red)" value={v("footer.taglineHighlight")} onChange={(x) => set("footer.taglineHighlight", x)} />
                    <TextInput label="Copyright" value={v("footer.copyright")} onChange={(x) => set("footer.copyright", x)} />
                    <TextInput label="Made in line" value={v("footer.madeIn")} onChange={(x) => set("footer.madeIn", x)} />
                  </div>
                  <ListEditor
                    items={v("footer.columns")}
                    onChange={(x) => set("footer.columns", x)}
                    addLabel="Add column"
                    newItem={() => ({ id: uid(), title: "New column", enabled: true, links: [] })}
                    itemTitle={(c) => c?.title || "Column"}
                    renderItem={(c, up) => (
                      <div className="space-y-3">
                        <div className="grid md:grid-cols-[1fr_auto] gap-3 items-end">
                          <TextInput label="Column title" value={c.title} onChange={(x) => up({ title: x })} />
                          <Toggle label="Visible" checked={c.enabled !== false} onChange={(x) => up({ enabled: x })} />
                        </div>
                        <ListEditor
                          items={c.links}
                          onChange={(x) => up({ links: x })}
                          addLabel="Add link"
                          newItem={{ label: "", href: "" }}
                          itemTitle={(l) => l?.label || "Link"}
                          renderItem={(l, upL) => (
                            <div className="grid md:grid-cols-2 gap-3">
                              <TextInput label="Text" value={l.label} onChange={(x) => upL({ label: x })} />
                              <TextInput label="Link" value={l.href} onChange={(x) => upL({ href: x })} />
                            </div>
                          )}
                        />
                      </div>
                    )}
                  />
                </Card>
              )}

              {tab === "adminLogin" && (
                <Card title="Admin login screen" subtitle="Three floating images on the left side of the admin login (food, dining table, delivery).">
                  <TextInput label="Panel title" value={v("title")} onChange={(x) => set("title", x)} />
                  <ListEditor
                    items={v("images")}
                    onChange={(x) => set("images", x)}
                    addLabel="Add image"
                    newItem={{ url: "", label: "" }}
                    itemTitle={(im, i) => im?.label || `Image ${i + 1}`}
                    renderItem={(im, up) => (
                      <div className="grid md:grid-cols-[2fr_1fr] gap-3">
                        <MediaUpload label="Image (transparent PNG / WEBP looks best)" value={im.url} onChange={(url) => up({ url })} />
                        <TextInput label="Label" value={im.label} onChange={(x) => up({ label: x })} />
                      </div>
                    )}
                  />
                </Card>
              )}
            </>
          )}
        </div>

        {showPreview && (
          <div className="hidden xl:block">
            <div className="sticky top-4 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b">
                <span className="text-sm font-semibold text-blue-700">● Live preview</span>
                <div className="flex items-center gap-1">
                  <button type="button" title="Computer" onClick={() => setPhone(false)} className={`p-1.5 rounded-lg ${phone ? "text-slate-400" : "bg-blue-50 text-blue-700"}`}><Monitor className="w-4 h-4" /></button>
                  <button type="button" title="Phone" onClick={() => setPhone(true)} className={`p-1.5 rounded-lg ${phone ? "bg-blue-50 text-blue-700" : "text-slate-400"}`}><Smartphone className="w-4 h-4" /></button>
                  <button type="button" title="Reload" onClick={() => frameRef.current?.contentWindow?.location.reload()} className="p-1.5 text-slate-500"><RefreshCw className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="h-[75vh] overflow-hidden">
                <iframe
                  ref={frameRef}
                  title="Preview"
                  src={"/?preview=1"}
                  className="origin-top-left"
                  // the frame is as high as the box after scaling, so its own scroll reaches the footer
                  style={
                    phone
                      ? { width: "390px", height: "100%", marginLeft: 44, border: 0 }
                      : { width: "1280px", height: `${100 / 0.375}%`, transform: "scale(0.375)", border: 0 }
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
