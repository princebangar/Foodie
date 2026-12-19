// Admin-controlled settings (Admin > User App Settings / Partner Onboarding & Rules / Website Landing Page).
// GET /food/public/app-config/:key. The last copy is kept in localStorage so screens render at once, then refresh.
import { useEffect, useState } from 'react';
import api from '@food/api';

const memory = new Map();
const inFlight = new Map();
const CACHE = 'app_config_v1:';

export function readAppConfig(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    const raw = globalThis.localStorage?.getItem(CACHE + key);
    if (raw) {
      const v = JSON.parse(raw);
      memory.set(key, v);
      return v;
    }
  } catch {
    // ignore bad cache
  }
  return null;
}

export function fetchAppConfig(key) {
  if (inFlight.has(key)) return inFlight.get(key);
  const p = api
    .get(`/food/public/app-config/${key}`)
    .then((res) => {
      const v = res?.data?.data || null;
      if (v) {
        memory.set(key, v);
        try {
          globalThis.localStorage?.setItem(CACHE + key, JSON.stringify(v));
        } catch {
          // storage full: keep memory copy
        }
      }
      return v;
    })
    .catch(() => readAppConfig(key))
    .finally(() => inFlight.delete(key));
  inFlight.set(key, p);
  return p;
}

/** Returns the config object (or `fallback` until the first copy arrives). */
export function useAppConfig(key, fallback = null) {
  const [value, setValue] = useState(() => readAppConfig(key) || fallback);
  useEffect(() => {
    let alive = true;
    fetchAppConfig(key).then((v) => {
      if (alive && v) setValue(v);
    });
    return () => {
      alive = false;
    };
  }, [key]);
  return value;
}

/** Dotted path read with fallback: cfgGet(cfg, 'otp.customerDeliveryOtp', true). */
export const cfgGet = (obj, path, fallback) => {
  const v = String(path)
    .split('.')
    .reduce((o, k) => (o == null ? undefined : o[k]), obj);
  return v === undefined || v === null ? fallback : v;
};
