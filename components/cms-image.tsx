import Image from "next/image";

// Hosts listed in next.config.mjs images.remotePatterns. Other hosts (any URL an editor
// pastes) skip resizing instead of breaking the page.
const optimizedHosts = new Set(["images.unsplash.com", "s3.aletcloud.com"]);

function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    return optimizedHosts.has(new URL(src).hostname);
  } catch {
    return false;
  }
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

  return (
    <div className={`relative overflow-hidden bg-cloud ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!canOptimize(src)} className="object-cover" />
    </div>
  );
}
