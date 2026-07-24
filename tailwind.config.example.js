// Example: feed the generated tokens into Tailwind.
// After `npm run build`, import the generated theme fragment and spread it in.
import tokens from "./dist/tailwind.tokens.js";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{html,ts,tsx}"],
  theme: {
    extend: tokens.theme.extend,
  },
};
