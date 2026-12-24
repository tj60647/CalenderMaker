import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old sign-in pages are gone, so old links go to the front page
  async redirects() {
    return [{ source: '/auth/:path*', destination: '/', permanent: false }];
  },
};

export default nextConfig;
