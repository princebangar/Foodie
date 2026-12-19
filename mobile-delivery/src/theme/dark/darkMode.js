// Dark mode for the whole app (Profile > Appearance).
// The screens are written with light colours only, in static StyleSheets. Instead of a second set of styles per screen,
// the JSX runtime of the app (src/theme/dark/jsx.js, wired in metro.config.js) sends the props of every element through
// themeProps() while dark mode is on, and the colours are translated by their role:
//   backgroundColor / gradient  white and grey surfaces -> near black, pale tints -> deep tints
//   text / icon colour          dark text -> light text, deep brand colours -> a lighter shade that reads on black
//   borders                     pale lines -> thin light lines
// Colours that already work on black (brand buttons, headers, white text, photos) stay as they are. In light mode the
// props are not touched at all. keepColors(style) marks a style that must not change (a QR code's white box, yellow
// buttons with black text ...).
import { ActivityIndicator, StyleSheet } from 'react-native';

let dark = false;
export const isDarkMode = () => dark;
export const setDarkMode = (on) => {
  dark = Boolean(on);
};

const PAGE = '#0B0B0B';
const CARD = '#1A1A1A';
const INSET = '#262626';
const STRIP = '#141414'; // full-width grey bands
const STRONG = '#3A3A3C';
const LINE = 'rgba(255, 255, 255, 0.12)';

// ------------------------------------------------------------------ colour maths
const NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };

function parse(value) {
  const s = value.trim().toLowerCase();
  if (NAMED[s]) return NAMED[s];
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (!/^([0-9a-f]{6}|[0-9a-f]{8})$/.test(h)) return null;
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  const m = /^rgba?\(([^)]+)\)$/.exec(s);
  if (!m) return null;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return p.length >= 3 && p.every(Number.isFinite) ? [p[0], p[1], p[2], p[3] ?? 1] : null;
}

function toHsl([r, g, b]) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l, 0];
  const s = d / (1 - Math.abs(2 * l - 1));
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const h = max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h * 60, s, l, d];
}

function fromHsl(h, s, l, a) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return Math.round((l - c / 2 + c * Math.max(0, Math.min(1, Math.abs(k - 3) - 1))) * 255);
  };
  return withAlpha([f(0), f(4), f(2)], a);
}

const withAlpha = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${Math.round(a * 1000) / 1000})`;
const fade = (hex, a) => (a >= 1 ? hex : withAlpha(parse(hex), a));

// Results are never translated again (a style often passes through several components). So a result must not be a colour
// the screens use themselves: text becomes #F2F3F6, not gray-100 #F3F4F6, which is also a background.
const results = new Set();
const isResult = (value) => results.has(value);

function cached(fn) {
  const cache = new Map();
  return (value) => {
    if (typeof value !== 'string' || results.has(value)) return value;
    let out = cache.get(value);
    if (out === undefined) {
      const rgba = parse(value);
      out = rgba && rgba[3] > 0 ? fn(value, rgba, toHsl(rgba)) : value;
      cache.set(value, out);
      if (out !== value) results.add(out);
    }
    return out;
  };
}

// grey: no visible tint (the d of toHsl is the raw colour difference, saturation is unreliable near white)
const isGrey = ([, s, l, d]) => d < 0.045 || (s < 0.28 && d < 0.2) || (l < 0.16 && d < 0.12);

/** Text and icons. */
export const darkFg = cached((value, [, , , a], hsl) => {
  const [h, s, l] = hsl;
  if (isGrey(hsl) || (s < 0.45 && l < 0.35)) {
    if (l >= 0.6) return value;
    // 900 -> almost white, 500 -> mid grey
    return fade(l < 0.2 ? '#F2F3F6' : l < 0.32 ? '#E4E6EB' : l < 0.42 ? '#D0D4DB' : '#A2A2AB', a);
  }
  // yellow and green look light already at a lower l
  const target = h > 40 && h < 170 ? 0.55 : 0.67;
  return l >= target - 0.08 ? value : fromHsl(h, Math.min(s, 0.85), target, a);
});

const surface = (white, grey) =>
  cached((value, [, , , a], hsl) => {
    const [h, s, l] = hsl;
    if (l < 0.72) return value;
    if (a < 0.6) {
      // white glass on a brand header stays; a see-through pale grey / tint was laid on a white page
      if (l > 0.992 && a <= 0.4) return value;
      return isGrey(hsl) ? `rgba(255, 255, 255, ${a < 0.35 ? 0.04 : 0.07})` : fromHsl(h, Math.min(s, 0.7), 0.5, 0.14);
    }
    if (isGrey(hsl)) return fade(l > 0.992 ? white : l > 0.9 ? grey : STRONG, a);
    return fromHsl(h, Math.min(s, l > 0.9 ? 0.45 : 0.5), l > 0.9 ? (white === PAGE ? 0.06 : 0.15) : 0.24, a);
  });
const darkCard = surface(CARD, INSET);
const darkStrip = surface(CARD, STRIP);
const darkPage = surface(PAGE, PAGE);

/** A black (or slate-900) button would vanish on the black page. Neutral #111 - #1f1f1f are the dark cards themselves. */
const darkSolid = cached((value, [, , , a], hsl) => (a > 0.9 && (hsl[2] < 0.06 || (hsl[2] < 0.16 && hsl[3] > 0.04 && hsl[3] < 0.12)) ? STRONG : value));

export const darkBorder = cached((value, [, , , a], hsl) => {
  const [h, s, l] = hsl;
  if (isGrey(hsl)) {
    if (l >= 0.75) return a < 0.6 ? value : LINE;
    return l < 0.3 ? (a < 0.6 ? withAlpha([255, 255, 255], Math.max(0.1, a)) : 'rgba(255, 255, 255, 0.22)') : value;
  }
  if (l >= 0.72) return fromHsl(h, Math.min(s, 0.6), 0.45, 0.4 * a);
  return l < 0.4 ? fromHsl(h, Math.min(s, 0.8), 0.55, a) : value;
});

/** Gradients: only those that paint a light surface; their see-through ends must follow, or the fade shows white. */
function darkGradient(list) {
  if (!Array.isArray(list) || !list.some((c) => typeof c === 'string' && darkCard(c) !== c)) return list;
  return list.map((c) => {
    if (typeof c !== 'string' || isResult(c)) return c;
    const rgba = parse(c);
    if (!rgba || rgba[3] >= 0.6) return darkCard(c);
    return toHsl(rgba)[2] > 0.72 ? withAlpha(parse(CARD), rgba[3]) : c;
  });
}

// ------------------------------------------------------------------ styles
const kept = new WeakSet();
/** Marks a style object whose colours stay the same in dark mode. */
export const keepColors = (style) => {
  kept.add(style);
  return style;
};

const FG = ['color', 'tintColor'];
const BORDER = ['borderColor', 'borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor'];
const COLOR_KEYS = ['backgroundColor', ...FG, ...BORDER];

/** Last value of the keys that matter in a (nested) style; `kept` styles switch the translation off. */
function collect(style, into) {
  if (!style || typeof style !== 'object') return true;
  if (Array.isArray(style)) return style.every((part) => collect(part, into));
  if (kept.has(style)) return false;
  for (const k in style) into[k] = style[k];
  return true;
}

const isPage = (f) =>
  ((f.flex === 1 || f.flexGrow === 1) && !f.borderRadius && !f.height && !f.borderWidth) ||
  (f.position === 'absolute' && f.top === 0 && f.bottom === 0 && f.left === 0 && f.right === 0 && !f.borderRadius);

const hasRadius = (f) => Object.keys(f).some((k) => k.endsWith('Radius') && f[k]) || typeof f.height === 'number';

// the round knob of a switch / radio stays white
const isKnob = (f) => typeof f.width === 'number' && f.width === f.height && f.width <= 26 && f.borderRadius >= f.width / 2 && !f.alignItems && !f.justifyContent;

function overrides(style) {
  const f = {};
  if (!collect(style, f)) return null;
  let out = null;
  const put = (k, v) => {
    if (v !== f[k]) (out ||= {})[k] = v;
  };
  for (const k of COLOR_KEYS) {
    const v = f[k];
    if (typeof v !== 'string') continue; // not set, or an animated colour
    if (k === 'backgroundColor') {
      if (isKnob(f)) continue;
      const mapped = isPage(f) ? darkPage(v) : hasRadius(f) ? darkCard(v) : darkStrip(v);
      put(k, mapped === v && f.borderRadius ? darkSolid(v) : mapped);
    } else put(k, FG.includes(k) ? darkFg(v) : darkBorder(v));
  }
  return out;
}

const styleCache = new WeakMap();
export function darkStyle(style) {
  if (!style) return style;
  if (typeof style === 'function') return (state) => darkStyle(style(state));
  if (typeof style !== 'object') return style;
  if (Array.isArray(style)) {
    const o = overrides(style);
    return o ? [...style, o] : style;
  }
  let out = styleCache.get(style);
  if (out === undefined) {
    const o = overrides(style);
    out = o ? { ...style, ...o } : style;
    styleCache.set(style, out);
  }
  return out;
}

// ------------------------------------------------------------------ props of one element
const FLIP = { dark: 'light' };
// icons (lucide, vector icons) are ref / class components; a plain function may use `color` for anything
const takesIconColor = (type) =>
  type === ActivityIndicator ||
  (typeof type === 'object' && type !== null && typeof type.render === 'function') ||
  (typeof type === 'function' && Boolean(type.prototype?.isReactComponent));

export function themeProps(type, props) {
  if (!props) return props;
  let out = null;
  for (const k in props) {
    const v = props[k];
    if (v == null || v === false || v === true) continue;
    let next = v;
    if (k === 'tagsStyles') {
      // HTML pages: one style per tag
      next = Object.fromEntries(Object.entries(v).map(([tag, st]) => [tag, darkStyle(st)]));
    } else if (k === 'style') next = typeof v === 'string' ? (FLIP[v] ?? v) : darkStyle(v); // a string: <StatusBar style="dark">
    else if (k.endsWith('Style')) next = k === 'statusBarStyle' ? (FLIP[v] ?? v) : typeof v === 'object' ? darkStyle(v) : v;
    else if (k === 'color') next = takesIconColor(type) ? darkFg(v) : v;
    else if (k === 'stroke' || k === 'placeholderTextColor') next = darkFg(v);
    else if (k === 'colors') next = darkGradient(v);
    else if (k === 'tint' && v === 'light') next = 'dark'; // BlurView
    else if (k === 'bg') next = darkPage(v); // <Screen bg>
    if (next !== v) (out ||= { ...props })[k] = next;
  }
  return out || props;
}

export const flattenDark = (style) => StyleSheet.flatten(dark ? darkStyle(style) : style);
