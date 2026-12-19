import { startTransition, useEffect, useState } from "react"
import { getPublicAppConfig } from "@food/api"
import { setStoreLinks } from "./appLinks"

let cached = null
let inflight = null

/** Website CMS (Admin > Website Landing Page). Returns null until loaded; callers keep their built-in text. */
export function loadLandingCms() {
  if (cached) return Promise.resolve(cached)
  if (!inflight) {
    inflight = getPublicAppConfig("landing_cms")
      .then((data) => {
        cached = data || {}
        setStoreLinks(cached.storeLinks)
        return cached
      })
      .catch(() => {
        inflight = null
        return {}
      })
  }
  return inflight
}

export const PREVIEW_MESSAGE = "foodie:landing-preview"
export const PREVIEW_READY = "foodie:landing-preview-ready"

/** Inside the admin editor's preview frame: unsaved changes arrive as messages from the same site. */
export const isPreview = () => window.parent !== window && new URLSearchParams(window.location.search).has("preview")

export default function useLandingCms() {
  const [cms, setCms] = useState(cached)
  useEffect(() => {
    let alive = true
    let previewing = false
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.type !== PREVIEW_MESSAGE) return
      previewing = true
      // low priority: the frame stays responsive (scrolling) while a big page re-renders
      startTransition(() => setCms(e.data.cms))
    }
    loadLandingCms().then((d) => alive && !previewing && setCms(d))
    if (isPreview()) {
      window.addEventListener("message", onMessage)
      window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin)
    }
    return () => {
      alive = false
      window.removeEventListener("message", onMessage)
    }
  }, [])
  return cms
}
