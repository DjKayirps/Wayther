import { defineConfig } from "vite";

const PHOTON_USER_AGENT = "DjK Wayther (https://wayther-five.vercel.app/)";

export default defineConfig({
  base: "./",
  server: {
    proxy: {
      "/api/photon": {
        target: "https://photon.komoot.io",
        changeOrigin: true,
        rewrite(path) {
          const incoming = new URL(path, "http://vite.local");
          const endpoint = incoming.searchParams.get("kind") === "reverse" ? "/reverse" : "/api/";
          incoming.searchParams.delete("kind");
          return `${endpoint}?${incoming.searchParams.toString()}`;
        },
        configure(proxy) {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.removeHeader("origin");
            proxyReq.removeHeader("referer");
            proxyReq.setHeader("user-agent", PHOTON_USER_AGENT);
          });
        },
      },
    },
  },
});
