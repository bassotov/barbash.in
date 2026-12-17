import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The PDF route reads its fonts from disk, which Vercel only ships if they're listed here.
  outputFileTracingIncludes: { "/cv.pdf": ["./src/assets/fonts/*.ttf"] },
  // The Hampstead map is retired. Old links land on the homepage.
  redirects: async () => [{ source: "/hampstead", destination: "/", permanent: false }],
};

export default nextConfig;
