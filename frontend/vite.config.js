import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Same port Create React App used, so local habits and links keep working.
    port: 3000,
    // Replaces CRA's "proxy" field: send API calls to the Express backend.
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
  build: {
    // The backend (backend/routes/index.js) and vercel.json's includeFiles
    // both expect the built app in frontend/build, as CRA produced it.
    outDir: "build",
  },
});
