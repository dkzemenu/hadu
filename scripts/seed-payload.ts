import config from "@payload-config";
import { getPayload } from "payload";
import { seedContent } from "../lib/seed.ts";

// Mirrors ./data into the CMS: updates matching entries and removes products and services
// that are no longer listed. A fresh database is also filled automatically on first start.
const payload = await getPayload({ config });
await seedContent(payload, { prune: true });
await payload.destroy();
