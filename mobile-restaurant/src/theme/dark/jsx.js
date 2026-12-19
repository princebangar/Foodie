// JSX runtime of the app's own files (metro.config.js points 'react/jsx-runtime' here for src/): the same as React's,
// plus the dark mode colours (darkMode.js) while dark mode is on.
import * as runtime from 'react/jsx-runtime';
import * as devRuntime from 'react/jsx-dev-runtime';
import { isDarkMode, themeProps } from './darkMode';

export const Fragment = runtime.Fragment;
export const jsx = (type, props, key) => runtime.jsx(type, isDarkMode() ? themeProps(type, props) : props, key);
export const jsxs = (type, props, key) => runtime.jsxs(type, isDarkMode() ? themeProps(type, props) : props, key);
export const jsxDEV = (type, props, ...rest) => devRuntime.jsxDEV(type, isDarkMode() ? themeProps(type, props) : props, ...rest);
