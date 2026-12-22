"use client";

import Image, { type ImageLoaderProps } from "next/image";

// Uploads (local /api/media or AletCloud S3) are resized by the app's own image optimizer,
// which is fast inside the datacenter (see images.remotePatterns in next.config.mjs).
const optimizedHosts = new Set(["s3.aletcloud.com"]);

function hostname(src: string) {
  try {
    return new URL(src).hostname;
  } catch {
    return "";
  }
}

// Unsplash resizes on its own CDN, so the browser loads the right size from Unsplash directly
// instead of the server downloading it first (slow and unreliable from the datacenter).
function unsplashLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}

type CmsImageProps = {
  src: string;
  alt?: string;
  className: string;
  sizes: string;
  priority?: boolean;
};

/** A CMS image in a fixed-height box (set the height in className), or a plain placeholder. */
export function CmsImage({ src, alt = "", className, sizes, priority = false }: CmsImageProps) {
  if (!src) {
    return <div className={`bg-cloud ${className}`} aria-hidden="true" />;
  }

  const host = src.startsWith("/") ? "" : hostname(src);
  const isUnsplash = host === "images.unsplash.com";
  // Any other host an editor pastes is shown as-is rather than breaking the page.
  const unoptimized = !isUnsplash && host !== "" && !optimizedHosts.has(host);

  return (
    <div className={`relative overflow-hidden bg-cloud ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loader={isUnsplash ? unsplashLoader : undefined}
        unoptimized={unoptimized}
        className="object-cover"
      />
    </div>
  );
}
