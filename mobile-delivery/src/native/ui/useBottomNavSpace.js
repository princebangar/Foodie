// Room a scrolling tab page needs at its end so the last card clears the floating bottom navigation
// (Food BottomNavigation / Taxi BottomNavbar: a 72px bar, 24px above the screen edge) and the Android
// system navigation bar under it (edge-to-edge: the app draws behind it, the web never had one).
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const BOTTOM_NAV_HEIGHT = 72;
export const BOTTOM_NAV_GAP = 24;

// Phones with the three navigation buttons have a ~44-48dp strip under the app. The bar's normal gap on top of that
// strip left it floating high above the buttons, so there it sits close to the strip and is a little slimmer.
// Gesture navigation (no strip) keeps the normal size and place. Prince, 19 Dec.
const BUTTON_NAV_MIN_INSET = 40; // same limit as native/NavBarScrim
export const isButtonNav = (insetBottom) => insetBottom >= BUTTON_NAV_MIN_INSET;
export const bottomNavMetrics = (insetBottom) =>
  isButtonNav(insetBottom) ? { height: 64, gap: 6 } : { height: BOTTOM_NAV_HEIGHT, gap: BOTTOM_NAV_GAP };

export function useBottomNavSpace(extra = 24) {
  const insets = useSafeAreaInsets();
  const { height, gap } = bottomNavMetrics(insets.bottom);
  return height + gap + insets.bottom + extra;
}
