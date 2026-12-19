// Admin > Partner Onboarding & Rules > cancellation policy for restaurants / delivery partners: the charges and
// points that apply to this partner, shown above the CMS cancellation & refund text.
import React from "react"
import { View } from "react-native"
import { AlertTriangle } from "lucide-react-native"
import { Text } from "@/native/ui"
import { useAppConfig } from "@/lib/appConfig"

export default function PartnerPolicyCard({ kind = "restaurant" }) {
  const rules = useAppConfig("partner_rules")
  const p = kind === "delivery" ? rules?.deliveryCancellation : rules?.restaurantCancellation
  if (!p || p.enabled === false) return null
  const stats =
    kind === "delivery"
      ? [
          { label: "Cancel after accepting", value: `₹${p.chargeAmount ?? 0}` },
          { label: "No-show at restaurant", value: `₹${p.noShowChargeAmount ?? 0}` },
        ]
      : [
          { label: "Free cancel window", value: `${p.freeWindowMinutes ?? 15} min` },
          { label: "Late cancel charge", value: `${p.chargeValue ?? 0}% (min ₹${p.minCharge ?? 0})` },
          { label: "Bad food (verified)", value: `${p.foodQualityDeductionPercent ?? 0}% of order` },
        ]
  return (
    <View style={{ marginBottom: 24 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <AlertTriangle size={18} color="#15498B" />
        <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827" }}>Charges that apply to you</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
        {stats.map((s) => (
          <View key={s.label} style={{ flexGrow: 1, minWidth: "45%", borderWidth: 1, borderColor: "#C3D0E1", backgroundColor: "#E7EFFA", borderRadius: 14, padding: 12 }}>
            <Text style={{ fontSize: 11, color: "#6B7280" }}>{s.label}</Text>
            <Text style={{ fontSize: 16, fontWeight: "800", color: "#0F3A70", marginTop: 2 }}>{s.value}</Text>
          </View>
        ))}
      </View>
      {(p.points || []).map((pt, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
          <Text style={{ color: "#15498B", fontWeight: "800" }}>•</Text>
          <Text style={{ flex: 1, fontSize: 14, lineHeight: 21, color: "#374151" }}>{pt}</Text>
        </View>
      ))}
    </View>
  )
}
