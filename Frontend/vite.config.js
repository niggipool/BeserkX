import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import removeConsole from "vite-plugin-remove-console";

export default defineConfig({
  plugins: [react(), tailwindcss(), removeConsole()],
  server: {
    port: 5137,
    host: "0.0.0.0",
  },
});
