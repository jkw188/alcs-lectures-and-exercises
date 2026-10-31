import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync } from "node:fs";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "keep-source-docx-private",
      configResolved(config) {
        if (!config.publicDir) return;
        const documents = readdirSync(config.publicDir, {
          recursive: true,
          withFileTypes: true,
        }).filter((entry) => entry.isFile() && /\.docx$/i.test(entry.name));
        if (documents.length)
          throw new Error(
            `Keep DOCX files in ignored sources/, outside public/: ${documents.map((entry) => entry.name).join(", ")}`,
          );
      },
    },
  ],
  base: "./",
  server: { allowedHosts: ["terminal.local"] },
});
