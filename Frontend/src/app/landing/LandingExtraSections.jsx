import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown, Heart, Loader2, Menu, Send, X } from "lucide-react"
import { toast } from "sonner"
import { sendContactMessage } from "@food/api"
import { openCmsLink } from "./appLinks"
import { landingIcon } from "./landingIcons"

const EASE_OUT = [0.22, 1, 0.36, 1]
const REVEAL = { once: true, amount: 0.2 }

/** Top bar (Admin > Website Landing Page > Header). Clear over the hero video, solid once the page is scrolled. */
export function LandingHeader({ header, logo, scrollToId }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  if (!header.enabled) return null
  const links = (header.links || []).filter((l) => l?.label && l?.href)
  const go = (href) => {
    setOpen(false)
    openCmsLink(href, scrollToId)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid || open ? "bg-[#0B0B0B]/95 backdrop-blur border-b border-white/10" : "bg-gradient-to-b from-black/60 to-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center gap-6">
        {header.showLogo !== false && (
          <button type="button" onClick={() => go("#home")} className="shrink-0" aria-label="Foodie home">
            <img src={logo} alt="Foodie" className="h-9 w-auto rounded-lg" />
          </button>
        )}
        <nav className="hidden lg:flex flex-1 items-center justify-center gap-6">
          {links.map((l, i) => (
            <button key={i} type="button" onClick={() => go(l.href)} className="text-sm font-medium text-gray-200 hover:text-white whitespace-nowrap transition-colors">
              {l.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto lg:ml-0 flex items-center gap-2">
          {header.buttonText && (
            <button
              type="button"
              onClick={() => go(header.buttonHref)}
              className="rounded-full bg-(--lp-primary) hover:bg-(--lp-dark) px-5 py-2 text-sm font-bold text-white whitespace-nowrap transition-colors"
            >
              {header.buttonText}
            </button>
          )}
          {links.length > 0 && (
            <button type="button" onClick={() => setOpen((o) => !o)} className="lg:hidden p-2 text-white" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          )}
        </div>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-white/10 px-4 py-2 max-h-[calc(100vh-4rem)] overflow-y-auto">
          {links.map((l, i) => (
            <button key={i} type="button" onClick={() => go(l.href)} className="block w-full text-left py-3 text-base font-medium text-gray-200 hover:text-white">
              {l.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}

/** Our vision: short text and cards. */
export function VisionSection({ data }) {
  if (!data.enabled) return null
  const items = (data.items || []).filter((i) => i?.title || i?.text)
  return (
    <section id="vision" className="py-16 md:py-20 px-6 bg-white text-gray-900">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10 max-w-3xl mx-auto">
          {data.label && <p className="text-xs font-bold tracking-[0.25em] text-(--lp-primary) mb-3">{data.label}</p>}
          <h2 className="text-3xl md:text-5xl font-black text-[#1A1A1A] whitespace-pre-line">{data.title}</h2>
          {data.text && <p className="text-gray-600 mt-4 text-base md:text-lg leading-relaxed whitespace-pre-line">{data.text}</p>}
        </div>
        <div className="flex flex-wrap justify-center gap-5">
          {items.map((item, i) => {
            const Icon = landingIcon(item.icon, Heart)
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL}
                transition={{ duration: 0.6, delay: i * 0.08, ease: EASE_OUT }}
                className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.85rem)] rounded-3xl border border-red-100 bg-red-50/50 p-6"
              >
                <span className="w-12 h-12 rounded-2xl bg-(--lp-primary)/10 text-(--lp-primary) flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </span>
                <h3 className="text-xl font-bold text-[#1A1A1A] mb-1">{item.title}</h3>
                <p className="text-gray-600">{item.text}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/** Our journey: numbered milestones under the Founder cards. */
export function JourneySection({ data }) {
  const items = (data.items || []).filter((i) => i?.title || i?.text)
  if (!data.enabled || !items.length) return null
  return (
    <section id="journey" className="py-14 md:py-16 px-6 bg-white text-gray-900">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-black text-center text-[#1A1A1A] mb-10">{data.title}</h2>
        <ol className="flex flex-wrap justify-center gap-8">
          {items.map((item, i) => (
            <li key={i} className="w-full sm:w-[220px] text-center">
              <span className="mx-auto mb-4 w-11 h-11 rounded-full bg-(--lp-primary) text-white font-bold flex items-center justify-center">{i + 1}</span>
              {item.label && <p className="text-xs font-bold uppercase tracking-wider text-(--lp-primary)">{item.label}</p>}
              <h3 className="text-lg font-bold text-[#1A1A1A] mt-1">{item.title}</h3>
              <p className="text-gray-600 text-sm mt-1 whitespace-pre-line">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** FAQ with one tab per group (customers, restaurants, delivery partners). */
export function FaqSection({ data }) {
  const groups = (data.groups || [])
    .map((g) => ({ ...g, items: (g?.items || []).filter((i) => i?.q && i?.a) }))
    .filter((g) => g.items.length)
  const [groupIndex, setGroupIndex] = useState(0)
  const [openIndex, setOpenIndex] = useState(0)
  if (!data.enabled || !groups.length) return null
  const current = Math.min(groupIndex, groups.length - 1)
  return (
    <section id="faq" className="py-16 md:py-20 px-6 bg-red-50 text-gray-900">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-5xl font-black text-[#1A1A1A]">{data.title}</h2>
          {data.subtitle && <p className="text-gray-600 mt-3">{data.subtitle}</p>}
        </div>
        {groups.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {groups.map((g, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setGroupIndex(i)
                  setOpenIndex(0)
                }}
                className={`rounded-full px-5 py-2 text-sm font-bold border transition-colors ${
                  i === current ? "bg-(--lp-primary) border-(--lp-primary) text-white" : "bg-white border-red-100 text-gray-700 hover:border-(--lp-primary)"
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
        )}
        <div className="space-y-3">
          {groups[current].items.map((item, i) => {
            const open = i === openIndex
            return (
              <div key={`${current}-${i}`} className="rounded-2xl bg-white border border-red-100 overflow-hidden">
                <button type="button" onClick={() => setOpenIndex(open ? -1 : i)} aria-expanded={open} className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-bold text-[#1A1A1A]">
                  {item.q}
                  <ChevronDown className={`w-5 h-5 shrink-0 text-(--lp-primary) transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                      <p className="px-5 pb-5 text-gray-600 leading-relaxed whitespace-pre-line">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const EMPTY = { name: "", phone: "", email: "", message: "" }
const inputCls =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-(--lp-primary)"

/** "Send us a message": admin reads these in Website Landing Page > Messages. */
export function ContactForm() {
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const field = (key) => ({ value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })), className: inputCls })

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (!form.phone.trim() && !form.email.trim()) {
      toast.error("Please enter a phone number or email")
      return
    }
    setBusy(true)
    try {
      await sendContactMessage(form)
      setForm(EMPTY)
      toast.success("Message sent. Our team will contact you soon.")
    } catch (err) {
      toast.error(err?.response?.data?.message || "Message not sent. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] p-6 md:p-8">
      <h3 className="text-xl font-bold mb-5">Send us a message</h3>
      <div className="grid md:grid-cols-3 gap-4">
        <input {...field("name")} required maxLength={80} placeholder="Your name" aria-label="Your name" autoComplete="name" />
        <input {...field("phone")} type="tel" maxLength={18} placeholder="Phone number" aria-label="Phone number" autoComplete="tel" />
        <input {...field("email")} type="email" maxLength={120} placeholder="Email" aria-label="Email" autoComplete="email" />
      </div>
      <textarea {...field("message")} required minLength={5} maxLength={2000} rows={4} placeholder="How can we help?" aria-label="Message" className={`${inputCls} mt-4`} />
      <button type="submit" disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-(--lp-primary) hover:bg-(--lp-dark) px-6 py-3 font-bold text-white disabled:opacity-60 transition-colors">
        {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} Send message
      </button>
    </form>
  )
}
