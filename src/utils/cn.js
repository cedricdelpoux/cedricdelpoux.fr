import {extendTailwindMerge} from "tailwind-merge"

// The custom theme scales of app/globals.css, which tailwind-merge cannot guess
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["0", "1", "2", "3", "4", "5", "6", "7"],
      radius: ["0", "1", "2", "3"],
      color: ["background", "background-light", "text", "primary", "secondary"],
    },
  },
})

export const cn = (...classes) => merge(classes.filter(Boolean).join(" "))
