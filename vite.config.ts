import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/Social-APP/",
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ["@heroui/react", "@emoji-mart/react", "emoji-mart"],
  },
});
