import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Port 8080 is the app running in Docker Compose.
  server: { proxy: { "/api": "http://localhost:8080" } },
});
