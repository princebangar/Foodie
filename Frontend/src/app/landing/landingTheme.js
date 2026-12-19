const HEX = /^#[0-9a-f]{6}$/i
const DEFAULT_PRIMARY = "#D32F2F"

/**
 * Colours from Admin > Website Landing Page > Theme as CSS variables on the page wrapper. The light red tints
 * (Tailwind red-50 / 100 / 200) follow the main colour only when admin changed it.
 */
export function landingThemeVars(theme = {}) {
  const pick = (v, d) => (HEX.test(v || "") ? v : d)
  const primary = pick(theme.primary, DEFAULT_PRIMARY)
  const mix = (pct, other) => `color-mix(in srgb, ${primary} ${pct}%, ${other})`
  const vars = {
    "--lp-primary": primary,
    "--lp-accent": pick(theme.accent, "#E64A53"),
    "--lp-band": pick(theme.band, "#F35E6B"),
    "--lp-dark": mix(82, "black"),
    "--lp-soft": mix(70, "white"),
  }
  if (primary.toUpperCase() !== DEFAULT_PRIMARY) {
    vars["--color-red-50"] = mix(6, "white")
    vars["--color-red-100"] = mix(14, "white")
    vars["--color-red-200"] = mix(28, "white")
  }
  return vars
}
