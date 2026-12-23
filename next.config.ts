import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Each page gets its own CSS and fonts. The default put the CV's styles and its four fonts on every page.
  // requestCost is in bytes: how much CSS a page may load for nothing to save one request.
  // The CSS then travels inside the HTML, which saves a round trip before anything shows.
  experimental: { cssChunking: { type: "graph", requestCost: 1000 }, inlineCss: true },
  // The PDF route reads its fonts and badges from disk, which Vercel only ships if they're listed here.
  outputFileTracingIncludes: { "/cv.pdf": ["./src/assets/fonts/*.ttf", "./src/assets/badges/*.svg"] },
  // The birthday card is a page of its own, built elsewhere into public/papa (docs/architecture.md).
  rewrites: async () => [{ source: "/papa", destination: "/papa/index.html" }],
  // The Hampstead map is retired. Old links land on the homepage.
  redirects: async () => [{ source: "/hampstead", destination: "/", permanent: false }],
};

export default nextConfig;
