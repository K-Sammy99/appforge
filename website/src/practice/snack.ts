// Turns the learner's app folder into an Expo Snack address, so the app runs in
// the browser and on a phone. The learner's own files aren't changed: only the
// copy sent to Snack gets the small adjustments Snack needs.

type Files = Record<string, string>;

// Packages Snack always has, so they don't need listing.
const BUILT_IN = new Set(["expo", "react", "react-dom", "react-native", "react-native-web", "@expo/metro-runtime", "expo-status-bar"]);
// What an Expo Router app needs in Snack.
const ROUTER_DEPS = ["expo-router", "expo-constants", "expo-linking", "react-native-safe-area-context", "react-native-screens"];
// Files Snack doesn't run, or that would confuse it.
const SKIP = /(^|\/)(package(-lock)?\.json|app\.json|eas\.json|tsconfig\.json|expo-env\.d\.ts|\.gitignore|\.env[^/]*|[^/]+\.(md|sql))$|^(supabase|scripts|assets|\.vscode)\/|(^|\/)(node_modules|\.git|\.expo|dist)\//;

function parseEnv(text: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of (text ?? "").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return out;
}

function relative(fromFile: string, target: string): string {
  const from = fromFile.split("/").slice(0, -1);
  const to = target.split("/");
  let i = 0;
  while (i < from.length && i < to.length - 1 && from[i] === to[i]) i++;
  const up = from.length - i;
  const rest = to.slice(i).join("/");
  return (up === 0 ? "./" : "../".repeat(up)) + rest;
}

export interface SnackApp {
  files: Record<string, { type: "CODE"; contents: string }>;
  dependencies: string[];
  /** Versions from the app's package.json, for packages Snack doesn't pin itself. */
  versions: Record<string, string>;
  /** EXPO_PUBLIC_ settings the code uses but .env.local doesn't set. */
  missingEnv: string[];
}

export function snackApp(all: Files, dir: string): SnackApp {
  const prefix = `${dir}/`;
  const env = parseEnv(all[`${dir}/.env.local`] ?? all[`${dir}/.env`]);
  const used = new Set<string>();
  const files: SnackApp["files"] = {};
  for (const [p, text] of Object.entries(all)) {
    if (!p.startsWith(prefix)) continue;
    const rel = p.slice(prefix.length);
    if (SKIP.test(rel) || !/\.(tsx?|jsx?|json)$/.test(rel)) continue;
    let code = text.replace(/process\.env\.(EXPO_PUBLIC_[A-Z0-9_]+)/g, (_m, name: string) => {
      used.add(name);
      return JSON.stringify(env[name] ?? "");
    });
    // The project's "@/..." shortcut means "src/...": Snack doesn't know it, so spell it out.
    code = code.replace(/(from\s+|import\s*\(\s*|require\s*\(\s*)(['"])@\/([^'"]+)\2/g, (_m, kw: string, q: string, target: string) => {
      return `${kw}${q}${relative(rel, `src/${target}`)}${q}`;
    });
    // Snack can't load this package's "/auto" entry, so call its setup
    // function the way "/auto" does (the browser already has URL built in).
    code = code.replace(
      /^\s*import\s+['"]react-native-url-polyfill\/auto(?:\.js)?['"];?[ \t]*$/m,
      "import { setupURLPolyfill } from 'react-native-url-polyfill'; // changed by AppForge for the preview\nif (typeof document === 'undefined') setupURLPolyfill();"
    );
    files[rel] = { type: "CODE", contents: code };
  }
  const routerDir = Object.keys(files).some((f) => f.startsWith("src/app/")) ? "./src/app" : Object.keys(files).some((f) => f.startsWith("app/")) ? "./app" : null;
  if (routerDir && !files["App.tsx"] && !files["App.js"]) {
    files["App.tsx"] = {
      type: "CODE",
      contents: `// Added by AppForge for the preview only: it starts Expo Router at your home screen.\nimport { ExpoRoot } from 'expo-router';\n\nconst ctx = require.context('${routerDir}');\n\nexport default function App() {\n  return <ExpoRoot context={ctx} location="/" />;\n}\n`,
    };
  }
  // Only the packages the code really uses: the template lists many more, and
  // asking Snack for all of them makes the preview slow.
  const imported = new Set<string>();
  for (const f of Object.values(files)) {
    for (const m of f.contents.matchAll(/(?:from\s+|import\s*\(?\s*|require\s*\(\s*)['"]([^'"./][^'"]*)['"]/g)) {
      const spec = m[1];
      const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
      if (!BUILT_IN.has(name) && !name.startsWith("node:")) imported.add(name);
    }
  }
  const deps = [...imported];
  if (routerDir) for (const d of ROUTER_DEPS) if (!deps.includes(d)) deps.push(d);
  let versions: Record<string, string> = {};
  try {
    versions = JSON.parse(all[`${dir}/package.json`] ?? "{}").dependencies ?? {};
  } catch {
    // A broken package.json shouldn't stop the preview.
  }
  return { files, dependencies: deps, versions, missingEnv: [...used].filter((n) => !env[n]) };
}
