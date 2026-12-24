// The live app preview, using Expo's snack-sdk. The code goes to Snack over a
// connection (not in the address), so apps of any size work. The same Snack
// can be opened on a phone in Expo Go with the QR code.
// This file is only loaded when the learner presses "Run my app".
import { Snack, isModulePreloaded, type SnackDependencies } from "snack-sdk";
import QRCode from "qrcode";
import type { SnackApp } from "./snack";

const SDK = "58.0.0"; // the Expo SDK the course uses

export interface Preview {
  update(app: SnackApp): void;
  stop(): void;
}

function dependencies(app: SnackApp): SnackDependencies {
  const out: SnackDependencies = {};
  for (const name of app.dependencies) {
    if (isModulePreloaded(name, SDK)) continue;
    out[name] = { version: app.versions[name] ?? "*" };
  }
  return out;
}

export function startPreview(host: HTMLElement, phoneBox: HTMLElement | null, app: SnackApp, name: string): Preview {
  host.innerHTML = "";
  const frame = document.createElement("iframe");
  frame.title = "Your app, running in Expo Snack";
  frame.className = "pa-snack";
  frame.allow = "geolocation; camera; microphone; clipboard-write";
  host.append(frame);
  const status = document.createElement("p");
  status.className = "pa-preview-status";
  status.setAttribute("role", "status");
  status.textContent = "Starting your app…";
  host.append(status);

  // Add ?debug-preview to the page address to see the player's messages.
  let debugLog: ((line: string) => void) | null = null;
  let stopDebug = () => {};
  if (new URLSearchParams(location.search).has("debug-preview")) {
    const pre = document.createElement("pre");
    pre.className = "pa-preview-debug";
    host.parentElement?.append(pre);
    debugLog = (line) => {
      pre.textContent += line.slice(0, 300) + "\n";
      pre.hidden = false;
    };
    const onMessage = (e: MessageEvent) => debugLog?.(`message from ${e.origin}: ${String(e.data)}`);
    window.addEventListener("message", onMessage);
    stopDebug = () => window.removeEventListener("message", onMessage);
  }

  const snack = new Snack({
    sdkVersion: SDK,
    name,
    files: app.files,
    dependencies: dependencies(app),
    online: true,
    codeChangesDelay: 500,
  });

  const added = new Set<string>();
  let shownUrl = "";
  let qrFor = "";
  let problem = "";
  const onState = (state: ReturnType<typeof snack.getState>) => {
    // Packages that the app's packages need in turn: add them, as Snack's own site does.
    const wanted = Object.entries(state.missingDependencies ?? {}).filter(([n, m]) => m.wantedVersion && !added.has(n));
    if (wanted.length) {
      for (const [n] of wanted) added.add(n);
      snack.updateDependencies(Object.fromEntries(wanted.map(([n, m]) => [n, { version: m.wantedVersion! }])));
    }
    const missing = Object.keys(state.missingDependencies ?? {}).filter((n) => !added.has(n));
    const errors = Object.entries(state.dependencies ?? {})
      .filter(([, d]) => (d as { error?: Error }).error)
      .map(([n]) => n);
    problem = errors.length
      ? `Snack couldn't load ${errors.join(", ")}. Check the package names in your imports.`
      : missing.length
        ? `Your app also needs ${missing.join(", ")}.`
        : "";
    if (problem) status.textContent = problem;
    if (phoneBox && state.url && state.url !== qrFor) {
      qrFor = state.url;
      QRCode.toDataURL(state.url, { margin: 1, width: 168 })
        .then((src) => {
          if (shownUrl === state.url) return;
          shownUrl = state.url;
          phoneBox.hidden = false;
          phoneBox.innerHTML = `<img src="${src}" width="120" height="120" alt="QR code that opens your app in Expo Go" /><p><strong>On your phone:</strong> install <a href="https://expo.dev/go" target="_blank" rel="noopener">Expo Go</a>, then scan this code with your camera (iPhone) or with Expo Go (Android). It updates as you change your code.</p>`;
        })
        .catch(() => undefined);
    }
  };
  // The listener only hears changes, so handle the current state once too.
  const unsubscribe = snack.addStateListener((state) => onState(state));
  onState(snack.getState());
  const logs = snack.addLogListener((log) => {
    debugLog?.(`log ${log.type}: ${String(log.message)}`);
    if (log.type === "error") status.textContent = `Your app has an error: ${String(log.message).split("\n")[0].slice(0, 200)}`;
  });

  // The page shows the app with Snack's own embed: save a copy of the app to
  // Snack, then load that copy. This works for apps of any size.
  let showing = 0;
  async function show() {
    const ticket = ++showing;
    status.textContent = "Starting your app…";
    // Save only once Snack has fetched every package (each gets a "handle"),
    // or the saved copy can't find them. Give up waiting after a minute.
    const started = Date.now();
    let lastWait = "";
    for (;;) {
      await new Promise((r) => setTimeout(r, 1000));
      if (ticket !== showing) return;
      const state = snack.getState();
      const pending = Object.entries(state.dependencies ?? {})
        // Expo's own modules are built into Snack's runtime and never get a handle.
        .filter(([n, d]) => !/^(@expo\/|expo-|expo$)/.test(n) && !(d as { handle?: string }).handle && !(d as { error?: Error }).error)
        .map(([n]) => n);
      const line = `waiting for: ${pending.join(", ") || "nothing"}`;
      if (line !== lastWait) debugLog?.((lastWait = line));
      const waiting = pending.length > 0 || Object.entries(state.missingDependencies ?? {}).some(([n, m]) => m.wantedVersion && !state.dependencies[n]);
      if (!waiting || Date.now() - started > 60_000) break;
      status.textContent = "Getting your app's packages ready…";
    }
    try {
      const saved = await snack.saveAsync({ ignoreUser: true });
      if (ticket !== showing) return;
      debugLog?.(`saved: ${JSON.stringify(saved)}`);
      const params = new URLSearchParams({ preview: "true", platform: "web", theme: "light", hideQueryParams: "true" });
      frame.src = `https://snack.expo.dev/embedded/${saved.id}?${params}`;
      status.textContent = problem || "Loading your app…";
      frame.addEventListener("load", () => setTimeout(() => {
        if (ticket === showing && !problem) status.textContent = "";
      }, 4000), { once: true });
    } catch (e) {
      debugLog?.(`save failed: ${String(e)}`);
      status.textContent = "Couldn't reach Expo Snack. Check your internet connection, then press Update my app.";
    }
  }
  void show();

  return {
    update(next) {
      snack.updateFiles(
        Object.fromEntries([
          ...Object.keys(snack.getState().files)
            .filter((f) => !(f in next.files))
            .map((f) => [f, null]),
          ...Object.entries(next.files),
        ]) as Parameters<typeof snack.updateFiles>[0]
      );
      snack.updateDependencies(dependencies(next));
      void show();
    },
    stop() {
      showing++;
      unsubscribe();
      logs();
      stopDebug();
      snack.setOnline(false);
    },
  };
}
