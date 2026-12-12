import { createCn } from "cn/config"

// cn merges class names and drops conflicting Tailwind classes. It has to know the
// design system's type scale: otherwise "text-label text-muted-foreground" reads as
// two text colours and the size is dropped.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["label", "body", "heading", "display"] }],
    },
  },
})
