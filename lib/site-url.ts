/** Public URL of the site without a trailing slash, from NEXT_PUBLIC_SERVER_URL. */
export const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000").replace(/\/+$/, "");
