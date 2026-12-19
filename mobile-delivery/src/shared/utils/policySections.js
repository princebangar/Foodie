/**
 * Splits a CMS policy (HTML made by plainTextToLegalHtml) into numbered sections for the
 * chip + accordion layout. Sections start at the top heading level that is used more than
 * once (usually "## 1. Something"); text before the first heading becomes the intro.
 */

const stripTags = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()

const isBlank = (html) => stripTags(html).length === 0

export function splitPolicySections(html) {
  const src = String(html || "")
  const counts = { h1: 0, h2: 0, h3: 0 }
  src.replace(/<(h[123])[\s>]/gi, (_, tag) => {
    counts[tag.toLowerCase()] += 1
    return ""
  })
  const level = ["h2", "h1", "h3"].find((t) => counts[t] >= 2) || ["h1", "h2", "h3"].find((t) => counts[t] >= 1)
  if (!level) return { intro: isBlank(src) ? "" : src, sections: [] }

  const re = new RegExp(`<${level}[^>]*>([\\s\\S]*?)</${level}>`, "gi")
  const sections = []
  let intro = ""
  let lastIndex = 0
  let current = null
  let match
  while ((match = re.exec(src))) {
    const before = src.slice(lastIndex, match.index)
    if (current) current.html += before
    else intro += before
    current = { title: stripTags(match[1]), html: "" }
    sections.push(current)
    lastIndex = re.lastIndex
  }
  if (current) current.html += src.slice(lastIndex)

  return {
    intro: isBlank(intro) ? "" : intro,
    sections: sections
      .filter((s) => s.title || !isBlank(s.html))
      .map((s, i) => {
        const numbered = /^\d+[.)]\s*/.test(s.title)
        return {
          id: `sec-${i + 1}`,
          title: numbered ? s.title : `${i + 1}. ${s.title}`,
          html: s.html.replace(/^(\s*<p><br><\/p>)+/i, "").replace(/(<p><br><\/p>\s*)+$/i, ""),
        }
      }),
  }
}

/** Picks a lucide icon name for a section title (kept as a string so both web and native can map it). */
export function policyIconName(title = "") {
  const t = String(title).toLowerCase()
  if (/collect|information|data we/.test(t)) return "Database"
  if (/use|purpose|how we/.test(t)) return "Settings"
  if (/share|third|partner|who we/.test(t)) return "Users"
  if (/location|gps|map/.test(t)) return "MapPin"
  if (/secur|protect|safe/.test(t)) return "ShieldCheck"
  if (/cookie|track/.test(t)) return "Cookie"
  if (/payment|price|fee|tax|charge|refund|wallet/.test(t)) return "CreditCard"
  if (/cancel/.test(t)) return "XCircle"
  if (/order|booking|delivery|service/.test(t)) return "ShoppingBag"
  if (/account|eligib|registr/.test(t)) return "UserRound"
  if (/right|choice|control|delete/.test(t)) return "SlidersHorizontal"
  if (/child|minor|age/.test(t)) return "Baby"
  if (/retention|keep|store/.test(t)) return "Archive"
  if (/change|update|amend/.test(t)) return "RefreshCw"
  if (/contact|support|help|grievance/.test(t)) return "Mail"
  if (/law|govern|dispute|liabil|indemn|terminat/.test(t)) return "Scale"
  if (/about|introduc|overview/.test(t)) return "Info"
  return "FileText"
}
