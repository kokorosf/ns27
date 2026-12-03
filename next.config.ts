import type { NextConfig } from "next";

// Cache Components (the create-next-app default in Next 16.5) is left off on purpose:
// with it on, pages that read params or data need <Suspense> / "use cache" and GET
// route handlers can be prerendered at build time. For a one-day build the classic
// request-time model is simpler for everyone.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
