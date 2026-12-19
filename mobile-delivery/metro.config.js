// Start-up speed: inline requires make a module run when it is first used instead of all of them while the bundle
// loads (Expo's default is off). Side-effect imports (index.js) still run first, in order.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const previous = config.transformer.getTransformOptions;
config.transformer.getTransformOptions = async (...args) => {
  const base = previous ? await previous(...args) : {};
  return { ...base, transform: { ...(base.transform || {}), inlineRequires: true } };
};

// Dark mode: the JSX of the app's own files goes through src/theme/dark/jsx.js, which recolours every element while dark
// mode is on. Packages (and that folder itself) keep React's runtime.
const path = require('path');
const SRC = path.join(__dirname, 'src') + path.sep;
const DARK = path.join(SRC, 'theme', 'dark') + path.sep;
const baseResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const from = context.originModulePath;
  if ((moduleName === 'react/jsx-runtime' || moduleName === 'react/jsx-dev-runtime') && from.startsWith(SRC) && !from.startsWith(DARK)) {
    return { type: 'sourceFile', filePath: path.join(DARK, 'jsx.js') };
  }
  return (baseResolve || context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
