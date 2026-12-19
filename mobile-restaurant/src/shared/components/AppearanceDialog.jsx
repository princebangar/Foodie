// Profile > Appearance: Light / Dark, same popup as the user app (Profile.jsx).
import React from "react"
import { Pressable, StyleSheet, View } from "react-native"
import { Moon, Sun } from "lucide-react-native"
import { Dialog, Text } from "@/native/ui"
import { alpha, colors, setAppTheme, useTheme } from "@/theme"

const OPTIONS = [
  { id: "light", title: "Light", sub: "Default light theme", icon: Sun, color: colors.yellow[500] },
  { id: "dark", title: "Dark", sub: "Dark theme", icon: Moon, color: colors.gray[600] },
]

export default function AppearanceDialog({ open, onClose, accent }) {
  const { scheme } = useTheme()
  const choose = (id) => {
    onClose()
    if (id !== scheme) setAppTheme(id)
  }
  return (
    <Dialog open={open} onClose={onClose} style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title}>Appearance</Text>
        <Text style={styles.sub}>Choose your preferred theme</Text>
      </View>
      <View style={styles.list}>
        {OPTIONS.map(({ id, title, sub, icon: Icon, color }) => {
          const active = id === scheme
          return (
            <Pressable
              key={id}
              onPress={() => choose(id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={title}
              style={[styles.choice, active && { borderColor: accent, backgroundColor: alpha(accent, 0.08) }]}
            >
              <View style={[styles.radio, active && { borderColor: accent, backgroundColor: accent }]}>{active ? <View style={styles.radioDot} /> : null}</View>
              <Icon size={20} color={color} />
              <View style={styles.texts}>
                <Text style={styles.choiceTitle}>{title}</Text>
                <Text style={styles.choiceSub}>{sub}</Text>
              </View>
            </Pressable>
          )
        })}
      </View>
    </Dialog>
  )
}

const styles = StyleSheet.create({
  card: { maxWidth: 384, borderRadius: 16, backgroundColor: colors.white },
  head: { paddingHorizontal: 20, paddingTop: 20 },
  title: { fontSize: 18, lineHeight: 28, fontWeight: "700", color: colors.gray[900] },
  sub: { fontSize: 14, lineHeight: 20, color: colors.gray[500] },
  list: { padding: 20, gap: 12 },
  choice: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 12, borderWidth: 2, borderColor: colors.gray[200] },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.gray[300], alignItems: "center", justifyContent: "center" },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.white },
  texts: { flex: 1 },
  choiceTitle: { fontSize: 14, lineHeight: 20, fontWeight: "600", color: colors.gray[900] },
  choiceSub: { fontSize: 12, lineHeight: 16, color: colors.gray[500] },
})
