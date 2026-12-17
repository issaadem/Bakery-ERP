export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        crust: "#271c14", cocoa: "#783b23", clay: "#b5542b",
        flour: "#f8f5f0", ink: "#2b1f17", muted: "#7d6e63",
        line: "#e6ded5", leaf: "#3d6f55"
      },
      fontFamily: {
        serif: ["Fraunces", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};