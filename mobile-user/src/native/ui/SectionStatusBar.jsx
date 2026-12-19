// Taxi and Food stay mounted side by side (app/(main)/_layout.jsx). React Native keeps status-bar settings as a stack
// where the newest entry wins, so the hidden half's screens would keep deciding the icon colour of the visible half.
// Screens inside a half use this StatusBar: it only exists while its half is the one on screen, and re-mounts (becomes
// the newest entry again) when that half comes back.
import React, { createContext, useCallback, useContext, useState } from 'react';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { useFocusEffect, usePathname } from 'expo-router';

const SectionActiveContext = createContext(true);

export function SectionActive({ prefix, children }) {
  const pathname = usePathname();
  const active = pathname === prefix || pathname.startsWith(`${prefix}/`);
  return <SectionActiveContext.Provider value={active}>{children}</SectionActiveContext.Provider>;
}

export function StatusBar(props) {
  const active = useContext(SectionActiveContext);
  return active ? <ExpoStatusBar {...props} /> : null;
}

// For a screen that stays mounted under the next one (the login screen after signing in, for example): its status
// bar exists only while the screen is focused, so its white icons do not come back on a white page above it.
export function FocusedStatusBar(props) {
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  return focused ? <StatusBar {...props} /> : null;
}
