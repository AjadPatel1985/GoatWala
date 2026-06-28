import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const projectName =
    String(env.VITE_PROJECT_NAME || env.PROJECT_NAME || "").trim() || "GoatWala Agro";

  return {
    plugins: [react()],
    define: {
      "import.meta.env.VITE_PROJECT_NAME": JSON.stringify(projectName),
    },
  };
});
