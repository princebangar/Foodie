import { LANDING_ICONS } from "../../../../../app/landing/landingIcons"
import { Card, Field, TextInput, TextArea, Toggle, MediaUpload, ListEditor } from "./CmsFields"

const uid = () => Math.random().toString(36).slice(2, 9)

const LINK_HELP =
  "Links can be a section of this page (#home, #features, #how-it-works, #partner-restaurant, #partner-delivery, #dining, #vision, #founders, #journey, #faq, #download, #contact-us), /page, https://..., or app:user / app:restaurant / app:delivery (store link)."

function ColorInput({ label, hint, value, onChange }) {
  const valid = /^#[0-9a-f]{6}$/i.test(value || "")
  return (
    <Field label={label} hint={valid ? hint : "Use a colour code like #D32F2F"}>
      <div className="mt-1 flex items-center gap-2">
        <input type="color" value={valid ? value : "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="w-12 h-10 rounded-lg border border-slate-200 p-1 bg-white" />
        <input value={value ?? ""} maxLength={7} onChange={(e) => onChange(e.target.value)} className="w-28 border border-slate-200 rounded-lg px-3 py-2 text-sm uppercase" />
      </div>
    </Field>
  )
}

function IconPicker({ value, onChange }) {
  return (
    <div>
      <span className="text-xs font-semibold text-slate-600">Icon</span>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {Object.entries(LANDING_ICONS).map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={value === name}
            onClick={() => onChange(name)}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center ${value === name ? "border-emerald-700 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}
          >
            <Icon className="w-4 h-4" />
          </button>
        ))}
      </div>
    </div>
  )
}

function ItemsEditor({ items, onChange, addLabel, withIcon }) {
  return (
    <ListEditor
      items={items}
      onChange={onChange}
      addLabel={addLabel}
      newItem={withIcon ? { icon: "star", title: "", text: "" } : { title: "", text: "" }}
      itemTitle={(it, i) => it?.title || `#${i + 1}`}
      renderItem={(it, up) => (
        <div className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <TextInput label="Title" value={it.title} onChange={(x) => up({ title: x })} />
            <TextInput label="Text" value={it.text} onChange={(x) => up({ text: x })} />
          </div>
          {withIcon && <IconPicker value={it.icon} onChange={(x) => up({ icon: x })} />}
        </div>
      )}
    />
  )
}

/** Editor of one landing section. `v(path)` reads and `set(path, value)` changes the landing_cms config. */
export default function LandingCmsTab({ tab, v, set }) {
  const text = (path, label, props = {}) => <TextInput label={label} value={v(path)} onChange={(x) => set(path, x)} {...props} />
  const area = (path, label, props = {}) => <TextArea label={label} value={v(path)} onChange={(x) => set(path, x)} {...props} />
  const toggle = (path, label, props = {}) => <Toggle label={label} checked={v(path)} onChange={(x) => set(path, x)} {...props} />
  const media = (path, label, props = {}) => <MediaUpload label={label} value={v(path)} onChange={(url) => set(path, url)} {...props} />
  const headings = (key) => (
    <div className="grid md:grid-cols-2 gap-4">
      {text(`${key}.title`, "Heading")}
      {text(`${key}.titleHighlight`, "Heading highlight (coloured)")}
    </div>
  )

  switch (tab) {
    case "theme":
      return (
        <Card title="Theme" subtitle="Colours and logo of the whole landing page.">
          <div className="grid md:grid-cols-3 gap-4">
            <ColorInput label="Main colour" hint="Buttons, icons, highlights" value={v("theme.primary")} onChange={(x) => set("theme.primary", x)} />
            <ColorInput label="Heading colour" hint="About heading and service icons" value={v("theme.accent")} onChange={(x) => set("theme.accent", x)} />
            <ColorInput label="App features background" hint="The coloured band with the phone" value={v("theme.band")} onChange={(x) => set("theme.band", x)} />
          </div>
          {media("theme.logo", "Logo", { hint: "Empty = the Foodie logo" })}
        </Card>
      )
    case "header":
      return (
        <Card title="Header" subtitle={`Top menu of the website. ${LINK_HELP}`}>
          {toggle("header.enabled", "Show header")}
          {toggle("header.showLogo", "Show logo")}
          <div className="grid md:grid-cols-2 gap-4">
            {text("header.buttonText", "Button text", { hint: "Empty = no button" })}
            {text("header.buttonHref", "Button link")}
          </div>
          <ListEditor
            items={v("header.links")}
            onChange={(x) => set("header.links", x)}
            addLabel="Add menu link"
            newItem={{ label: "", href: "" }}
            itemTitle={(l) => l?.label || "Link"}
            renderItem={(l, up) => (
              <div className="grid md:grid-cols-2 gap-3">
                <TextInput label="Text" value={l.label} onChange={(x) => up({ label: x })} />
                <TextInput label="Link" value={l.href} onChange={(x) => up({ href: x })} />
              </div>
            )}
          />
        </Card>
      )
    case "hero":
      return (
        <Card title="Hero" subtitle="First screen of the website.">
          {text("hero.title", "Heading")}
          {area("hero.subtitle", "Sub heading")}
          {text("hero.scrollText", "Scroll text")}
          <div className="grid md:grid-cols-2 gap-4">
            {media("hero.video", "Background video (mp4)", { accept: "video/mp4,video/webm", kind: "video", hint: "Empty = the built-in video" })}
            {media("hero.image", "Background image", { hint: "When set, it is shown instead of the video" })}
          </div>
        </Card>
      )
    case "about":
      return (
        <>
          <Card title="About" subtitle="The section after the first screen, with floating food images.">
            {toggle("about.enabled", "Show About text")}
            {area("about.title", "Heading", { rows: 2 })}
            {area("about.text", "Text")}
            <div className="grid md:grid-cols-3 gap-4">
              {["Left image", "Top right image", "Bottom right image"].map((label, i) => (
                <div key={label}>{media(`about.images.${i}`, label)}</div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">Transparent PNG / WEBP looks best. Empty = the built-in image.</p>
          </Card>
          <Card title="App features" subtitle="Coloured band with the phone.">
            {toggle("appFeatures.enabled", "Show App features section")}
            {area("appFeatures.title", "Heading", { rows: 2 })}
            {area("appFeatures.text", "Text", { rows: 2 })}
          </Card>
        </>
      )
    case "services":
      return (
        <Card title="Services" subtitle="White card under the About text. Three items fit in one line.">
          {toggle("services.enabled", "Show services card")}
          <ItemsEditor withIcon items={v("services.items")} onChange={(x) => set("services.items", x)} addLabel="Add service" />
        </Card>
      )
    case "vision":
      return (
        <Card title="Vision">
          {toggle("vision.enabled", "Show Vision section")}
          <div className="grid md:grid-cols-2 gap-4">
            {text("vision.label", "Small label")}
            {text("vision.title", "Title")}
          </div>
          {area("vision.text", "Text")}
          <ItemsEditor withIcon items={v("vision.items")} onChange={(x) => set("vision.items", x)} addLabel="Add card" />
        </Card>
      )
    case "howItWorks":
      return (
        <Card title="How it works">
          {toggle("howItWorks.enabled", "Show How it works section")}
          {headings("howItWorks")}
          {text("howItWorks.subtitle", "Subtitle")}
          <ItemsEditor withIcon items={v("howItWorks.steps")} onChange={(x) => set("howItWorks.steps", x)} addLabel="Add step" />
        </Card>
      )
    case "dining":
      return (
        <Card title="Dining & takeaway">
          {toggle("dining.enabled", "Show Dining section")}
          {headings("dining")}
          {area("dining.text", "Text")}
          <div className="grid md:grid-cols-2 gap-4">
            {media("dining.mainImage", "Restaurant photo")}
            {media("dining.foodImage", "Food photo")}
          </div>
          <ItemsEditor items={v("dining.points")} onChange={(x) => set("dining.points", x)} addLabel="Add point" />
        </Card>
      )
    case "audiences":
      return ["restaurant", "delivery"].map((who) => (
        <Card
          key={who}
          title={who === "restaurant" ? "For restaurants" : "For delivery partners"}
          subtitle="Button link: a website path (/food/restaurant/login) or a full link (Play Store)."
        >
          {toggle(`audiences.${who}.enabled`, "Show this section")}
          {text(`audiences.${who}.badge`, "Small label")}
          {headings(`audiences.${who}`)}
          {area(`audiences.${who}.text`, "Text")}
          <div className="grid md:grid-cols-2 gap-4">
            {text(`partners.${who}Button`, "Button text")}
            {text(`partners.${who}Url`, "Button link")}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="grid md:grid-cols-2 gap-3">
              {text(`audiences.${who}.steps.${i}.title`, `Step ${i + 1}`)}
              {text(`audiences.${who}.steps.${i}.text`, "Step text")}
            </div>
          ))}
        </Card>
      ))
    case "journey":
      return (
        <Card title="Our journey" subtitle="Milestones shown under the Founder cards. Rows without a title and text are hidden.">
          {toggle("journey.enabled", "Show Journey section")}
          {text("journey.title", "Title")}
          <ListEditor
            items={v("journey.items")}
            onChange={(x) => set("journey.items", x)}
            addLabel="Add milestone"
            newItem={{ label: "", title: "", text: "" }}
            itemTitle={(it, i) => it?.title || it?.label || `#${i + 1}`}
            renderItem={(it, up) => (
              <div className="space-y-3">
                <div className="grid md:grid-cols-2 gap-3">
                  <TextInput label="Small label / year" value={it.label} onChange={(x) => up({ label: x })} />
                  <TextInput label="Title" value={it.title} onChange={(x) => up({ title: x })} />
                </div>
                <TextArea label="Text" rows={2} value={it.text} onChange={(x) => up({ text: x })} />
              </div>
            )}
          />
        </Card>
      )
    case "faq":
      return (
        <Card title="FAQ" subtitle="Each group is a tab on the website.">
          {toggle("faq.enabled", "Show FAQ section")}
          <div className="grid md:grid-cols-2 gap-4">
            {text("faq.title", "Title")}
            {text("faq.subtitle", "Subtitle")}
          </div>
          <ListEditor
            items={v("faq.groups")}
            onChange={(x) => set("faq.groups", x)}
            addLabel="Add group"
            newItem={() => ({ id: uid(), title: "New group", items: [] })}
            itemTitle={(g) => g?.title || "Group"}
            renderItem={(g, up) => (
              <div className="space-y-3">
                <TextInput label="Group name" value={g.title} onChange={(x) => up({ title: x })} />
                <ListEditor
                  items={g.items}
                  onChange={(x) => up({ items: x })}
                  addLabel="Add question"
                  newItem={{ q: "", a: "" }}
                  itemTitle={(it, i) => it?.q || `Question ${i + 1}`}
                  renderItem={(it, upQ) => (
                    <div className="space-y-3">
                      <TextInput label="Question" value={it.q} onChange={(x) => upQ({ q: x })} />
                      <TextArea label="Answer" value={it.a} onChange={(x) => upQ({ a: x })} />
                    </div>
                  )}
                />
              </div>
            )}
          />
        </Card>
      )
    case "download":
      return (
        <Card title="Download app section" subtitle="The card with the phone and the QR code.">
          {toggle("download.enabled", "Show Download section")}
          <div className="grid md:grid-cols-3 gap-4">
            {text("download.title", "Heading start")}
            {text("download.titleHighlight", "Heading highlight")}
            {text("download.titleEnd", "Heading end")}
          </div>
          {area("download.text", "Text")}
          {area("download.qrText", "Text above the QR code", { rows: 2 })}
          {media("download.qrImage", "QR code image", { hint: "Empty = the built-in QR code. It opens /get-app, which uses the store links above." })}
        </Card>
      )
    default:
      return null
  }
}
