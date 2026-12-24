import { test } from "node:test";
import assert from "node:assert/strict";
import { snackApp } from "../../website/src/practice/snack.ts";

// The live preview sends a copy of the learner's app to Expo Snack. Snack
// doesn't know a few things a real Expo project does, so the copy is adjusted.

const habitApp = {
  "habit-app/.env.local": "EXPO_PUBLIC_SUPABASE_URL=https://example.supabase.co\nEXPO_PUBLIC_SUPABASE_KEY=abc\n",
  "habit-app/package.json": JSON.stringify({ dependencies: { "@supabase/supabase-js": "^2.0.0", "react-native-url-polyfill": "^4.0.0" } }),
  "habit-app/src/app/index.tsx": "import SignIn from '@/components/sign-in';\nexport default function Index() { return <SignIn />; }\n",
  "habit-app/src/components/sign-in.tsx": "import { supabase } from '@/lib/supabase';\nexport default function SignIn() { return null; }\n",
  "habit-app/src/lib/supabase.ts":
    "import 'react-native-url-polyfill/auto';\nimport { createClient } from '@supabase/supabase-js';\nexport const supabase = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL!, process.env.EXPO_PUBLIC_MISSING!);\n",
  "habit-app/node_modules/x/index.js": "ignored",
  "other-app/App.tsx": "not part of this app",
};

test("the preview copy fills in env values and spells out @/ imports", () => {
  const app = snackApp(habitApp, "habit-app");
  const lib = app.files["src/lib/supabase.ts"].contents;
  assert.match(lib, /createClient\("https:\/\/example\.supabase\.co"!, ""!\)/);
  assert.deepEqual(app.missingEnv, ["EXPO_PUBLIC_MISSING"]);
  assert.match(app.files["src/app/index.tsx"].contents, /from '\.\.\/components\/sign-in'/);
  assert.match(app.files["src/components/sign-in.tsx"].contents, /from '\.\.\/lib\/supabase'/);
});

test("the URL polyfill is loaded through its main entry, which Snack can find", () => {
  const lib = snackApp(habitApp, "habit-app").files["src/lib/supabase.ts"].contents;
  assert.doesNotMatch(lib, /url-polyfill\/auto/);
  assert.match(lib, /import \{ setupURLPolyfill \} from 'react-native-url-polyfill'/);
  assert.match(lib, /setupURLPolyfill\(\)/);
});

test("an Expo Router app gets a preview-only App.tsx, and only its own files and used packages go", () => {
  const app = snackApp(habitApp, "habit-app");
  assert.match(app.files["App.tsx"].contents, /require\.context\('\.\/src\/app'\)/);
  assert.ok(!Object.keys(app.files).some((f) => f.startsWith("node_modules") || f.includes("other-app")));
  assert.ok(app.dependencies.includes("@supabase/supabase-js"));
  assert.ok(app.dependencies.includes("react-native-url-polyfill"));
  assert.ok(app.dependencies.includes("expo-router"));
  assert.equal(app.versions["react-native-url-polyfill"], "^4.0.0");
});

test("an app without a router keeps its own App.tsx", () => {
  const app = snackApp({ "todo-app/App.tsx": "import { Text } from 'react-native';\nexport default () => <Text>Hi</Text>;\n" }, "todo-app");
  assert.equal(Object.keys(app.files).join(), "App.tsx");
  assert.deepEqual(app.dependencies, []);
});
