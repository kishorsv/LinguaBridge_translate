/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#050914",
        navy: "#0a1430",
        panel: "#0c1838",
        electric: "#2f7bff",
        cyanx: "#22d3ee",
        muted: "#93a0c0"
      },
      fontFamily: { display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"], body: ["Inter", "system-ui", "sans-serif"] },
      boxShadow: { glow: "0 0 40px rgba(47,123,255,.35)", card: "0 20px 60px rgba(0,0,0,.45)" }
    }
  },
  plugins: []
};
