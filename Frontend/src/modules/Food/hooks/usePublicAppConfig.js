import { useEffect, useState } from "react"
import { getPublicAppConfig } from "@food/api"

const cache = {}

/** Admin-controlled settings (Admin > Partner Onboarding & Rules, User App Settings ...). null until loaded. */
export default function usePublicAppConfig(key) {
  const [value, setValue] = useState(cache[key] || null)
  useEffect(() => {
    let alive = true
    getPublicAppConfig(key)
      .then((data) => {
        cache[key] = data || null
        if (alive) setValue(cache[key])
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [key])
  return value
}

/** Same rules as in the apps: shown / mandatory per field. `needsNew` is only true once admin's rules are loaded. */
export const fieldRules = (config) => {
  const f = config?.fields || {}
  const shows = (key) => f[key]?.enabled !== false
  return {
    shows,
    needs: (key) => shows(key) && f[key]?.required !== false,
    needsNew: (key) => f[key]?.enabled === true && f[key]?.required === true,
  }
}
