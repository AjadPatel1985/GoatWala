/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        /** Forest green — logo background & primary brand */
        brand: {
          50: "#eef5f0",
          100: "#d5e8dc",
          200: "#abd1b9",
          300: "#7fb896",
          400: "#54996f",
          500: "#357a52",
          600: "#286041",
          700: "#1e4d35",
          800: "#163828",
          900: "#0f2619",
          950: "#0a1a12",
        },
        /** Gold — logo "Wala" accent, CTAs, nav active */
        gold: {
          50: "#fbf8ee",
          100: "#f5eed0",
          200: "#ebdda3",
          300: "#dfca72",
          400: "#d4af37",
          500: "#c9a227",
          600: "#b8921f",
          700: "#9a7a1a",
          800: "#7d6216",
          900: "#664f12",
        },
        /** Bright lime — logo "AGRO" accent, success badges */
        agro: {
          50: "#f3fae8",
          100: "#e3f2cc",
          200: "#c8e699",
          300: "#a8d662",
          400: "#8fc944",
          500: "#7bc142",
          600: "#6aaf38",
          700: "#54962d",
          800: "#457827",
          900: "#3a6322",
        },
        cream: {
          DEFAULT: "#f2f6f2",
        },
      },
    },
  },
  plugins: [],
};
