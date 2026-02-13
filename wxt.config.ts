import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "Tab Graveyard",
    description: "Auto-closes stale tabs and preserves them in a visual graveyard",
    permissions: [
      "tabs",
      "activeTab",
      "storage",
      "unlimitedStorage",
      "alarms",
      "bookmarks",
    ],
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
