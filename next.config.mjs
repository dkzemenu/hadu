import { withPayload } from "@payloadcms/next/withPayload";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    // Hosts next/image may resize. Images from any other host are shown as-is
    // (see components/cms-image.tsx), so editors can paste any image URL.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "s3.aletcloud.com" }
    ]
  },
  async rewrites() {
    // Browsers request /favicon.ico by default; serve the SVG icon.
    return [{ source: "/favicon.ico", destination: "/favicon.svg" }];
  }
};

export default withPayload(nextConfig);
