import path from "path";
import { fileURLToPath } from "url";
import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from "vite";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { community } from "./api/community";
import github from "./api/github";
import { photos } from "./api/photos";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function localApi(server: ViteDevServer | PreviewServer) {
  const dir = path.join(homedir(), ".local", "share", "anton-portfolio");
  mkdirSync(dir, { recursive: true });
  const env = loadEnv(server.config.mode, __dirname, ["GUESTBOOK_", "BLOB_", "VERCEL_OIDC_TOKEN"]);
  const owner = {
    url: "file:" + path.join(dir, "community.db"),
    origin: env.GUESTBOOK_ORIGIN ?? "http://localhost:" + (server.config.server.port ?? 4000),
    clientId: env.GUESTBOOK_GITHUB_CLIENT_ID,
    clientSecret: env.GUESTBOOK_GITHUB_CLIENT_SECRET,
  };
  const local = community({ ...owner, adminKey: env.GUESTBOOK_ADMIN_KEY });
  const localPhotos = photos({
    ...owner,
    blobStoreId: env.BLOB_STORE_ID,
    blobPublicKey: env.BLOB_WEBHOOK_PUBLIC_KEY,
    oidcToken: env.VERCEL_OIDC_TOKEN,
  });
  server.middlewares.use("/api/community", (req, res) => {
    void local(req, res);
  });
  server.middlewares.use("/api/photos", (req, res) => {
    void localPhotos(req, res);
  });
  server.middlewares.use("/api/github", (req, res) => {
    void github(req, res);
  });
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "portfolio-api",
      configureServer: localApi,
      configurePreviewServer: localApi,
    },
  ],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  server: {
    port: 4000,
  },
});
