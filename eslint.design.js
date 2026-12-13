// The design system's lint, for an app's ESLint. Installed with app-defaults; add it once:
//   import design from "./eslint.design.js"
//   export default defineConfig([ ...your config, design ])
// The theme already removes off-system Tailwind classes (text-sm, font-medium, shadow-md,
// rounded-md, bg-red-500): no-unknown-classes reports them, reading the theme from the
// CSS file in components.json. no-restricted-classes covers what a theme cannot remove.
// This repo's own lint (scripts/lint.mjs) uses the same `restrict` list.
import { existsSync, readFileSync } from "node:fs";
import tailwind from "eslint-plugin-better-tailwindcss";

// Any variants in front (hover:, sm:, data-checked:), then the class itself.
const V = "^(?:[^:\\s]+:)*";
const COLOURED = "text|bg|border(?:-[trblxyse])?|ring|ring-offset|outline|divide|fill|stroke|from|via|to|decoration|caret|accent|placeholder|shadow";
const SPACING = "-?(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y)";

export const restrict = [
  {
    pattern: `${V}(?:font|leading|tracking|drop-shadow|inset-shadow|${COLOURED})-\\[[^\\]]+\\](?:/\\S+)?$`,
    message: "No arbitrary type, colour or shadow values: use a token. See DESIGN.md, \"In code\".",
  },
  {
    pattern: `${V}(?!bg-black/\\d+$)(?:${COLOURED})-(?:black|white)(?:/\\S+)?$`,
    message: "No black or white: use a colour token. The one exception is the dialog scrim, bg-black/30.",
  },
  {
    pattern: `${V}${SPACING}-(?!(?:0|1|2|3|4|6|8|12|px|auto)$)\\S+$`,
    message: "Spacing steps are 1, 2, 3, 4, 6, 8 and 12.",
  },
  {
    pattern: `${V}duration-(?!(?:100|200)$)\\S+$`,
    message: "Durations are duration-100 (press) and duration-200 (enter and exit).",
  },
  {
    pattern: `${V}ease-(?:in|in-out|linear)$`,
    message: "Motion uses ease-out.",
  },
  {
    pattern: "(?:^|:)dark:",
    message: "No dark: overrides: the colour tokens carry both themes.",
  },
];

// The app's Tailwind entry CSS, where the theme is installed.
const entryPoint = existsSync("components.json") ? JSON.parse(readFileSync("components.json", "utf8")).tailwind?.css : undefined;

export default {
  name: "keagan/design-system",
  files: ["**/*.{js,jsx,ts,tsx}"],
  plugins: { "better-tailwindcss": tailwind },
  settings: { "better-tailwindcss": { entryPoint } },
  rules: {
    "better-tailwindcss/no-unknown-classes": "error",
    "better-tailwindcss/no-restricted-classes": ["error", { restrict }],
  },
};
