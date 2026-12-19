// Policy body as chips + numbered accordion cards (Terms, Privacy, Refund, Shipping, Cancellation), plus the
// optional "at a glance" cards and "step by step" charges that admin sets on refund / cancellation pages.
// Same logic as the website's PolicySectionsView (Frontend/src/modules/Food/components/user/PolicySectionsView.jsx).
import React, { useMemo, useRef, useState } from "react"
import { Linking, Pressable, ScrollView, View, useWindowDimensions } from "react-native"
import RenderHTML from "react-native-render-html"
import * as Icons from "lucide-react-native"
import { Text } from "@/native/ui"
import { fonts } from "@/theme"
import { resolveFont } from "@/theme/fonts"
import { dropEmptyParagraphs } from "@/lib/cmsHtml"
import { splitPolicySections, policyIconName } from "@/shared/utils/policySections"

const RED = "#B80B3D"
const font = (w) => resolveFont(fonts.poppins, w)

const BASE_STYLE = { color: "#4B5563" } // list bullets
const tagsStyles = {
  p: { fontSize: 14, lineHeight: 22, fontFamily: font(400), color: "#4B5563", marginTop: 0, marginBottom: 10 },
  li: { fontSize: 14, lineHeight: 22, fontFamily: font(400), color: "#4B5563" },
  ul: { marginTop: 0, marginBottom: 10, paddingLeft: 20 },
  ol: { marginTop: 0, marginBottom: 10, paddingLeft: 20 },
  h1: { fontSize: 17, fontFamily: font(700), color: "#111827", marginTop: 6, marginBottom: 8 },
  h2: { fontSize: 16, fontFamily: font(700), color: "#111827", marginTop: 6, marginBottom: 8 },
  h3: { fontSize: 15, fontFamily: font(700), color: "#111827", marginTop: 6, marginBottom: 6 },
  strong: { fontFamily: font(700), color: "#111827" },
  b: { fontFamily: font(700), color: "#111827" },
  a: { color: RED, textDecorationLine: "underline" },
  span: { backgroundColor: "transparent" },
}

function badgeTone(badge = "") {
  const b = String(badge).toLowerCase()
  if (/free|no charge|full refund/.test(b)) return { bg: "#ECFDF5", fg: "#047857", border: "#A7F3D0" }
  if (/no refund|not/.test(b)) return { bg: "#FEF2F2", fg: "#B91C1C", border: "#FECACA" }
  return { bg: "#FFFBEB", fg: "#B45309", border: "#FDE68A" }
}

function GlanceAndSteps({ extra }) {
  const glance = Array.isArray(extra?.glance) ? extra.glance.filter((g) => g && (g.label || g.value)) : []
  const steps = Array.isArray(extra?.steps) ? extra.steps.filter((s) => s && s.title) : []
  if (!glance.length && !steps.length) return null
  return (
    <View style={{ gap: 18, marginBottom: 18 }}>
      {glance.length > 0 && (
        <View>
          <Text style={st.blockTitle}>{extra.glanceTitle || "Cancellation at a glance"}</Text>
          <View style={st.glanceGrid}>
            {glance.map((g, i) => (
              <View key={i} style={st.glanceCard}>
                <View style={st.glanceIcon}>
                  <Icons.Clock3 size={14} color={RED} />
                </View>
                <Text style={st.glanceLabel}>{String(g.label || "").toUpperCase()}</Text>
                <Text style={st.glanceValue}>{g.value || "-"}</Text>
                {!!g.note && <Text style={st.glanceNote}>{g.note}</Text>}
              </View>
            ))}
          </View>
        </View>
      )}
      {steps.length > 0 && (
        <View>
          <Text style={st.blockTitle}>{extra.stepsTitle || "What you pay, step by step"}</Text>
          {!!extra.stepsSubtitle && <Text style={st.blockSub}>{extra.stepsSubtitle}</Text>}
          <View style={st.stepsBox}>
            {steps.map((s, i) => {
              const tone = badgeTone(s.badge)
              return (
                <View key={i} style={[st.stepRow, i > 0 && st.stepDivider]}>
                  <View style={st.stepNum}>
                    <Text style={st.stepNumText}>{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={st.stepTitle}>{s.title}</Text>
                    {!!s.desc && <Text style={st.stepDesc}>{s.desc}</Text>}
                  </View>
                  {!!s.badge && (
                    <View style={[st.badge, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                      <Text style={[st.badgeText, { color: tone.fg }]}>{s.badge}</Text>
                    </View>
                  )}
                </View>
              )
            })}
          </View>
        </View>
      )}
    </View>
  )
}

/**
 * Renders inside the page's own ScrollView. `scrollRef` (optional) lets the chips scroll to a section.
 */
export default function PolicySections({ content, intro, lastUpdated, extra, scrollRef }) {
  const { width } = useWindowDimensions()
  const { intro: htmlIntro, sections } = useMemo(() => splitPolicySections(dropEmptyParagraphs(content)), [content])
  const [open, setOpen] = useState(() => new Set(sections.map((s) => s.id)))
  const [active, setActive] = useState(sections[0]?.id)
  const offsets = useRef({})
  const listTop = useRef(0)
  const allOpen = sections.length > 0 && open.size >= sections.length
  const htmlWidth = Math.max(0, width - 32 - 32)

  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const jump = (id) => {
    setActive(id)
    setOpen((prev) => new Set(prev).add(id))
    const y = offsets.current[id]
    if (scrollRef?.current && y != null) scrollRef.current.scrollTo({ y: Math.max(0, listTop.current + y - 8), animated: true })
  }

  const onLink = { a: { onPress: (_e, href) => href && Linking.openURL(href).catch(() => {}) } }

  return (
    <View>
      {!!lastUpdated && <Text style={st.updated}>Last updated {lastUpdated}</Text>}
      {(!!intro || !!htmlIntro) && (
        <View style={st.intro}>
          {intro ? (
            <Text style={st.introText}>{intro}</Text>
          ) : (
            <RenderHTML contentWidth={htmlWidth} source={{ html: htmlIntro }} baseStyle={BASE_STYLE} tagsStyles={tagsStyles} renderersProps={onLink} />
          )}
        </View>
      )}

      <GlanceAndSteps extra={extra} />

      {sections.length > 0 ? (
        <>
          <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
            {sections.map((s) => (
              <Pressable key={s.id} onPress={() => jump(s.id)} style={[st.chip, active === s.id && st.chipActive]}>
                <Text style={[st.chipText, active === s.id && st.chipTextActive]} numberOfLines={1}>
                  {s.title}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable
            onPress={() => setOpen(allOpen ? new Set() : new Set(sections.map((s) => s.id)))}
            style={{ alignSelf: "flex-end", paddingVertical: 8 }}
            hitSlop={8}
          >
            <Text style={st.collapse}>{allOpen ? "Collapse all" : "Expand all"}</Text>
          </Pressable>

          <View style={{ gap: 12 }} onLayout={(e) => (listTop.current = e.nativeEvent.layout.y)}>
            {sections.map((s) => {
              const Icon = Icons[policyIconName(s.title)] || Icons.FileText
              const isOpen = open.has(s.id)
              return (
                <View key={s.id} style={st.card} onLayout={(e) => (offsets.current[s.id] = e.nativeEvent.layout.y)}>
                  <Pressable onPress={() => toggle(s.id)} style={st.cardHead}>
                    <View style={st.cardIcon}>
                      <Icon size={16} color={RED} />
                    </View>
                    <Text style={st.cardTitle}>{s.title}</Text>
                    {isOpen ? <Icons.ChevronUp size={18} color="#9CA3AF" /> : <Icons.ChevronDown size={18} color="#9CA3AF" />}
                  </Pressable>
                  {isOpen && (
                    <View style={st.cardBody}>
                      <RenderHTML contentWidth={htmlWidth} source={{ html: s.html }} baseStyle={BASE_STYLE} tagsStyles={tagsStyles} renderersProps={onLink} />
                    </View>
                  )}
                </View>
              )
            })}
          </View>
        </>
      ) : (
        !!content && (
          <View style={[st.card, { padding: 16 }]}>
            <RenderHTML contentWidth={htmlWidth} source={{ html: dropEmptyParagraphs(content) }} baseStyle={BASE_STYLE} tagsStyles={tagsStyles} renderersProps={onLink} />
          </View>
        )
      )}
    </View>
  )
}

/** True when a page has something for PolicySections to show. */
export const hasPolicyBody = (page) =>
  Boolean(
    (page?.content && page.content.replace(/<[^>]*>/g, "").trim()) ||
      page?.extra?.glance?.length ||
      page?.extra?.steps?.length,
  )

const st = {
  updated: { fontSize: 12, color: "#6B7280", marginBottom: 10 },
  intro: { backgroundColor: "rgba(203,32,45,0.06)", borderWidth: 1, borderColor: "rgba(203,32,45,0.15)", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16 },
  introText: { fontSize: 14, lineHeight: 21, color: "#374151" },
  blockTitle: { fontSize: 15, fontFamily: font(700), color: "#111827", marginBottom: 8 },
  blockSub: { fontSize: 12, color: "#6B7280", marginTop: -4, marginBottom: 8 },
  glanceGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  glanceCard: { width: "47.5%", backgroundColor: "#fff", borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 16, padding: 12 },
  glanceIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(203,32,45,0.1)", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  glanceLabel: { fontSize: 9, fontFamily: font(600), color: "#6B7280", letterSpacing: 0.4 },
  glanceValue: { fontSize: 16, fontFamily: font(800), color: "#111827", marginTop: 2 },
  glanceNote: { fontSize: 11, color: "#6B7280", marginTop: 3, lineHeight: 15 },
  stepsBox: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 16 },
  stepRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 12 },
  stepDivider: { borderTopWidth: 1, borderTopColor: "#F3F4F6" },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center" },
  stepNumText: { fontSize: 11, fontFamily: font(700), color: "#374151" },
  stepTitle: { fontSize: 13, fontFamily: font(600), color: "#111827" },
  stepDesc: { fontSize: 11, color: "#6B7280", marginTop: 2, lineHeight: 15 },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, maxWidth: 110 },
  badgeText: { fontSize: 10, fontFamily: font(600) },
  chip: { borderWidth: 1, borderColor: "#E5E7EB", backgroundColor: "#fff", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, maxWidth: 240 },
  chipActive: { backgroundColor: RED, borderColor: RED },
  chipText: { fontSize: 12, fontFamily: font(600), color: "#374151" },
  chipTextActive: { color: "#fff" },
  collapse: { fontSize: 12, fontFamily: font(700), color: RED },
  card: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 16, overflow: "hidden" },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 13 },
  cardIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: "rgba(203,32,45,0.1)", alignItems: "center", justifyContent: "center" },
  cardTitle: { flex: 1, fontSize: 14, fontFamily: font(700), color: "#111827" },
  cardBody: { paddingHorizontal: 14, paddingBottom: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#F3F4F6" },
}
