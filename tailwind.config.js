const { palette } = require("jiti")(__filename)("./src/constants/palette.ts");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: palette,
    },
  },
  plugins: [],
};
