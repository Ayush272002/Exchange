import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: "src/test/setup.ts",
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/test/**", "**/__tests__/**"],
      reporter: ["text", "html"],
    },
    // Lets Vite resolve the next/* files that next-intl imports.
    server: { deps: { inline: ["next-intl"] } },
  },
});
