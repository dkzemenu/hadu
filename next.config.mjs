import { withPayload } from "@payloadcms/next/withPayload";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    // Remote hosts the app's image optimizer may resize. Unsplash images are resized by
    // Unsplash's CDN and other hosts are shown as-is (see components/cms-image.tsx).
    remotePatterns: [{ protocol: "https", hostname: "s3.aletcloud.com" }]
  },
  async redirects() {
    // One public address for visitors and search engines: www goes to the bare domain.
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.haduengineering.com" }],
        destination: "https://haduengineering.com/:path*",
        permanent: true
      }
    ];
  },
  async rewrites() {
    // Browsers request /favicon.ico by default; serve the SVG icon.
    return [{ source: "/favicon.ico", destination: "/favicon.svg" }];
  }
};

export default withPayload(nextConfig);
