import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/tarefas": "http://localhost:3000",
      "/contas": "http://localhost:3000",
    },
  },
});
