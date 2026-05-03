export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "Inter", "ui-sans-serif", "system-ui"]
      },
      colors: {
        vault: {
          ink: "#0f0f1a",
          panel: "#171724",
          soft: "#f7e9b9",
          amber: "#f59e0b"
        }
      },
      boxShadow: {
        glow: "0 24px 80px rgba(245, 158, 11, 0.18)",
        card: "0 18px 60px rgba(0, 0, 0, 0.28)"
      }
    }
  },
  plugins: []
};
