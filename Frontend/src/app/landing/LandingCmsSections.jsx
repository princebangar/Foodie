import { motion } from "framer-motion"
import { Phone, Mail, Clock, MapPin, MessageCircle, Headset, Quote, User } from "lucide-react"
import { openCmsLink } from "./appLinks"
import { ContactForm } from "./LandingExtraSections"

const EASE_OUT = [0.22, 1, 0.36, 1]
const REVEAL = { once: true, amount: 0.2 }

const initials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase() || "F"

const paragraphs = (text = "") =>
  String(text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

/** Founder & Co-Founder: one full card per person (Admin > Website Landing Page > Founder). */
export function FoundersSection({ data }) {
  const people = (data?.people || []).filter((p) => p && p.enabled !== false && p.name)
  if (!data?.enabled || !people.length) return null
  return (
    <section id="founders" className="py-16 md:py-24 px-6 bg-gradient-to-b from-[#FFF5F5] to-white text-gray-900">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          {data.label && <p className="text-xs font-bold tracking-[0.25em] text-(--lp-primary) mb-3">{data.label}</p>}
          <h2 className="text-3xl md:text-5xl font-black text-[#1A1A1A]">{data.title}</h2>
          {data.subtitle && <p className="text-gray-500 mt-3 text-base md:text-lg">{data.subtitle}</p>}
        </div>
        <div className="space-y-8">
          {people.map((p, idx) => (
            <motion.article
              key={p.id || idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL}
              transition={{ duration: 0.7, ease: EASE_OUT }}
              className={`bg-white rounded-[28px] border border-red-100 shadow-[0_20px_60px_-25px_rgba(211,47,47,0.25)] p-6 md:p-10 flex flex-col gap-8 ${
                idx % 2 ? "md:flex-row-reverse" : "md:flex-row"
              }`}
            >
              <div className="shrink-0 mx-auto md:mx-0">
                {p.photo ? (
                  <img
                    src={p.photo}
                    alt={p.name}
                    loading="lazy"
                    className="w-48 h-56 md:w-60 md:h-72 rounded-3xl object-cover shadow-xl"
                  />
                ) : (
                  <div className="w-48 h-56 md:w-60 md:h-72 rounded-3xl bg-gradient-to-br from-(--lp-primary) to-[#7f1010] text-white flex items-center justify-center text-6xl font-black shadow-xl">
                    {initials(p.name) || <User className="w-16 h-16" />}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-2xl md:text-3xl font-black text-[#1A1A1A]">{p.name}</h3>
                {p.role && <p className="text-sm font-bold tracking-wider uppercase text-(--lp-primary) mt-1">{p.role}</p>}
                <div className="mt-5 space-y-3 text-gray-600 leading-relaxed text-[15px] md:text-base">
                  {paragraphs(p.bio).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                {p.quote && (
                  <div className="mt-6 flex gap-3 items-start border-l-4 border-(--lp-primary) bg-red-50/60 rounded-r-xl px-4 py-3">
                    <Quote className="w-5 h-5 text-(--lp-primary) shrink-0 mt-0.5" />
                    <p className="font-semibold text-gray-800">{p.quote}</p>
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

function InfoRow({ icon: Icon, label, value, href }) {
  if (!value) return null
  const body = (
    <>
      <span className="w-10 h-10 rounded-xl bg-(--lp-primary)/15 text-(--lp-soft) flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-gray-500 uppercase tracking-wider">{label}</span>
        <span className="block text-white font-semibold break-words">{value}</span>
      </span>
    </>
  )
  return href ? (
    <a href={href} className="flex items-center gap-3 hover:opacity-80 transition-opacity">{body}</a>
  ) : (
    <div className="flex items-center gap-3">{body}</div>
  )
}

/** Contact Us + Support cards (footer "Contact" scrolls here). */
export function ContactSection({ contact, support }) {
  const showContact = contact?.enabled !== false && contact
  const showSupport = support?.enabled !== false && support
  if (!showContact && !showSupport) return null
  const digits = (v) => String(v || "").replace(/[^\d+]/g, "")
  return (
    <section id="contact-us" className="py-14 md:py-20 px-6 bg-[#0B0B0B]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-5xl font-black">{contact?.title || "Contact Us"}</h2>
          {contact?.subtitle && <p className="text-gray-400 mt-3">{contact.subtitle}</p>}
        </div>
        <div className={`grid gap-6 ${showContact && showSupport ? "md:grid-cols-2" : "max-w-xl mx-auto"}`}>
          {showContact && (
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] p-6 md:p-8 space-y-5">
              <h3 className="text-xl font-bold flex items-center gap-2"><Phone className="w-5 h-5 text-(--lp-primary)" /> Get in touch</h3>
              <InfoRow icon={User} label="Contact person" value={contact.name} />
              <InfoRow icon={Phone} label="Cell" value={contact.phone} href={`tel:${digits(contact.phone)}`} />
              <InfoRow icon={Mail} label="Email" value={contact.email} href={`mailto:${contact.email}`} />
              <InfoRow icon={Clock} label="Hours" value={contact.hours} />
              <InfoRow icon={MapPin} label="Address" value={contact.address} />
            </div>
          )}
          {showSupport && (
            <div className="rounded-3xl border border-(--lp-primary)/30 bg-gradient-to-br from-[#2a0d0d] to-[#120707] p-6 md:p-8 space-y-5">
              <h3 className="text-xl font-bold flex items-center gap-2"><Headset className="w-5 h-5 text-(--lp-primary)" /> {support.title || "Support"}</h3>
              {support.text && <p className="text-gray-300 leading-relaxed">{support.text}</p>}
              <InfoRow icon={Phone} label="Call support" value={support.phone} href={`tel:${digits(support.phone)}`} />
              <InfoRow
                icon={MessageCircle}
                label="WhatsApp"
                value={support.whatsapp}
                href={support.whatsapp ? `https://wa.me/${digits(support.whatsapp).replace(/^\+/, "").replace(/^(\d{10})$/, "91$1")}` : undefined}
              />
              <InfoRow icon={Mail} label="Email" value={support.email} href={`mailto:${support.email}`} />
              <InfoRow icon={Clock} label="Hours" value={support.hours} />
            </div>
          )}
        </div>
        {showContact && contact.formEnabled && <ContactForm />}
      </div>
    </section>
  )
}

/** Footer columns from Admin (add / remove / rename columns and links). */
export function CmsFooterColumns({ footer, contact, logo = "/logo.webp", scrollToId, storeButtons, hasFounders }) {
  const columns = (footer?.columns || []).filter((c) => c && c.enabled !== false)
  return (
    <>
    <img src={logo} alt="Foodie" className="h-10 w-auto rounded-lg mb-8" />
    {/* as many columns as fit, so admin can add or remove columns */}
    <div className="grid grid-cols-2 md:grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-x-6 gap-y-10 mb-10">
      {footer?.enabled !== false &&
        columns.map((column) => (
          <div key={column.id || column.title}>
            <h4 className="h-10 flex items-center font-semibold text-white text-base lg:text-lg mb-5">{column.title}</h4>
            <ul className="space-y-3.5">
              {(column.links || []).filter((l) => l?.label && (l.href !== "#founders" || hasFounders)).map((item, i) => (
                <li key={`${item.label}-${i}`}>
                  <button
                    type="button"
                    onClick={() => openCmsLink(item.href, scrollToId)}
                    className="text-left text-gray-400 hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      <div className="col-span-2 md:col-span-1">
        <h4 className="h-10 flex items-center font-semibold text-white text-base lg:text-lg mb-5">{contact?.title || "Contact Us"}</h4>
        <ul className="space-y-3.5 text-gray-400 mb-6">
          {contact?.name && <li>{contact.name}</li>}
          {contact?.phone && (
            <li>
              <a href={`tel:${String(contact.phone).replace(/[^\d+]/g, "")}`} className="hover:text-white transition-colors">Cell. {contact.phone}</a>
            </li>
          )}
          {contact?.email && (
            <li>
              <a href={`mailto:${contact.email}`} className="hover:text-white transition-colors break-words text-[15px]">{contact.email}</a>
            </li>
          )}
        </ul>
        {storeButtons}
      </div>
    </div>
    </>
  )
}
