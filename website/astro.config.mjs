// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// One sidebar group per level that has lessons (lesson pages are generated from ../content).
const LEVEL_TITLES = ["Setup and first win", "TypeScript basics", "Building screens", "Real apps", "Pro skills", "Ship it"];
const levelGroups = LEVEL_TITLES.flatMap((title, n) =>
  existsSync(new URL(`./src/content/docs/course/level-${n}`, import.meta.url))
    ? [{ label: `Level ${n}: ${title}`, items: [{ autogenerate: { directory: `course/level-${n}` } }] }]
    : []
);

export default defineConfig({
  vite: {
    resolve: {
      // snack-sdk (the practice app's live preview) uses Node's "assert"; give the browser a small stand-in.
      alias: { assert: fileURLToPath(new URL("./src/practice/shims/assert.ts", import.meta.url)) },
    },
  },
  site: "https://appforge-henna.vercel.app",
  integrations: [
    starlight({
      title: "AppForge",
      description: "A free course that teaches you to build mobile apps from scratch, inside VS Code.",
      logo: { src: "./src/assets/logo.svg" },
      favicon: "/favicon.svg",
      head: [
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        { tag: "script", attrs: { src: "/progress.js", defer: true } },
      ],
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/K-Sammy99/appforge" }],
      editLink: { baseUrl: "https://github.com/K-Sammy99/appforge/edit/main/website/" },
      customCss: ["./src/styles/theme.css"],
      sidebar: [
        { label: "Start here", slug: "start-here" },
        { label: "The course", items: [{ label: "Overview", slug: "course" }, ...levelGroups] },
        { label: "Resources", slug: "resources" },
        { label: "Glossary", slug: "glossary" },
        { label: "About AppForge", slug: "about" },
        { label: "Help make AppForge", slug: "contribute" },
      ],
    }),
  ],
});
