import path from "node:path";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import { loadRedirects } from "./lib/redirects";

export default async function configure(phase: string): Promise<NextConfig> {
  if (!process.env.VELITE_STARTED && [PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD].includes(phase)) {
    process.env.VELITE_STARTED = "1";
    const { build } = await import("velite");
    await build({
      watch: phase === PHASE_DEVELOPMENT_SERVER,
      clean: phase === PHASE_PRODUCTION_BUILD,
      strict: phase === PHASE_PRODUCTION_BUILD,
    });
  }
  return {
    experimental: { cpus: 2 },
    async redirects() { return loadRedirects(path.join(process.cwd(), "redirects.json")); },
    async headers() {
      const cache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
      return [
        { source: "/:dir(product|people|fonts|static)/:path*", headers: cache },
        { source: "/:file(logo-light\\.svg|icon\\.svg|favicon\\.png)", headers: cache },
      ];
    },
  };
}
