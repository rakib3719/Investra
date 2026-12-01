import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
      },
      {
        protocol: "https",
        hostname: "syed-rakib-hasan.vercel.app",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/campaigns/:slug*",
        destination: "/funds/:slug*",
        permanent: true,
      },
      {
        source: "/campaigns",
        destination: "/funds",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
