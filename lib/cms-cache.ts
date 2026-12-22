import { revalidateTag } from "next/cache";

export const CMS_CACHE_TAG = "cms";

/**
 * Clears the cached CMS reads in lib/cms.ts so the website shows an edit right away.
 * Outside a Next.js request (e.g. `npm run cms:seed`) there is no cache to clear, and
 * revalidateTag throws; that is safe to ignore.
 */
export function revalidateCmsContent() {
  try {
    revalidateTag(CMS_CACHE_TAG, { expire: 0 });
  } catch {
    // Not running inside Next.js.
  }
}
