module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "var(--color-green-dark)",
          DEFAULT: "var(--color-green-primary)",
          emerald: "var(--color-green-emerald)",
          soft: "var(--color-green-soft)",
          pale: "var(--color-green-pale)",
        },
        canvas: "var(--color-canvas)",
        charcoal: "var(--color-charcoal)",
      },
      borderRadius: {
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        card: "1rem",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        raised: "var(--shadow-raised)",
      },
    },
  },
  plugins: [],
}