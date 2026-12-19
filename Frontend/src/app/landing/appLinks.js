import { toast } from "sonner"

/**
 * Store links for the Foodie apps.
 *
 * Leave a link empty ("") while that app is not published yet: anything that
 * points at it (landing page buttons, footer "Apps For You", the QR code's
 * /get-app page) then shows "coming soon" instead of opening a store.
 *
 * When the apps are live, paste the links here. Nothing else needs to change:
 * iPhone / iPad visitors (Safari or Chrome) go to `ios`, everyone else to `android`.
 */
export const APP_LINKS = {
  user: { android: "https://play.google.com/store/apps/details?id=com.user.foodie", ios: "" },
  restaurant: { android: "", ios: "" },
  delivery: { android: "", ios: "" },
}

/** Admin > Website Landing Page > Store links overrides the defaults above. */
export function setStoreLinks(links) {
  if (!links || typeof links !== "object") return
  for (const app of ["user", "restaurant", "delivery"]) {
    if (links[app]) APP_LINKS[app] = { android: links[app].android || "", ios: links[app].ios || "" }
  }
}

/** Opens a CMS link: '#id' scrolls, 'app:x' opens the store, '/path' or 'https://' navigates. */
export function openCmsLink(href, scrollToId) {
  const h = String(href || "").trim()
  if (!h) return
  if (h.startsWith("app:")) return openAppStore(h.slice(4))
  if (h.startsWith("#")) {
    if (scrollToId) return scrollToId(h.slice(1))
    window.location.hash = h
    return
  }
  if (/^(https?:|mailto:|tel:)/i.test(h)) {
    window.open(h, "_blank", "noopener,noreferrer")
    return
  }
  window.location.href = h
}

const APP_NAMES = {
  user: "Foodie app",
  restaurant: "Foodie Restaurant Partner app",
  delivery: "Foodie Delivery Partner app",
}

/** True on iPhone, iPod and iPad (iPadOS reports itself as a Mac with touch). */
export function isAppleMobile() {
  if (typeof navigator === "undefined") return false
  const ua = navigator.userAgent || ""
  if (/iPhone|iPad|iPod/i.test(ua)) return true
  return /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1
}

/** The store link for this device, or "" if that app isn't published yet. */
export function getStoreLink(app = "user") {
  const links = APP_LINKS[app] || APP_LINKS.user
  return (isAppleMobile() ? links.ios : links.android) || ""
}

export function getAppName(app = "user") {
  return APP_NAMES[app] || APP_NAMES.user
}

/** Opens the right store for this device, or says the app is coming soon. */
export function openAppStore(app = "user") {
  const url = getStoreLink(app)
  if (url) {
    window.open(url, "_blank", "noopener,noreferrer")
    return
  }
  toast(`${getAppName(app)} is coming soon`, {
    description: "It will be available on the Play Store and App Store shortly.",
  })
}
