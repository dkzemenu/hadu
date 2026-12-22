import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import sharp from "sharp";
import { buildConfig } from "payload";
import { revalidateCmsContent } from "./lib/cms-cache.ts";
import { migrations } from "./migrations/index.ts";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const databaseUrl =
  process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING;

if (!databaseUrl) {
  throw new Error("Missing DATABASE_URL, POSTGRES_URL, or POSTGRES_URL_NON_POOLING for Payload.");
}

const payloadSecret = process.env.PAYLOAD_SECRET;

if (!payloadSecret && process.env.NODE_ENV === "production") {
  throw new Error("Missing PAYLOAD_SECRET. Set a long random value before running in production.");
}

const parsedDatabaseUrl = new URL(databaseUrl);
parsedDatabaseUrl.searchParams.delete("sslmode");

// DATABASE_SSL: "false" for databases without TLS (e.g. a private network), "verify" to
// check the server certificate, anything else (default) uses TLS without verification.
const databaseSsl =
  process.env.DATABASE_SSL === "false"
    ? false
    : { rejectUnauthorized: process.env.DATABASE_SSL === "verify" };

// When S3_BUCKET is set, uploads go to S3-compatible object storage (AletCloud, Supabase,
// AWS...). Otherwise they are written to public/media on local disk (fine for development,
// but lost on redeploy in a container).
const useS3 = Boolean(process.env.S3_BUCKET);

const textArrayField = (name, label) => ({
  name,
  label,
  type: "array",
  fields: [
    {
      name: "value",
      type: "text",
      required: true
    }
  ]
});

const sortOrderField = {
  name: "sortOrder",
  type: "number",
  label: "Display order",
  admin: {
    position: "sidebar",
    description: "Lower numbers appear first on the website. Leave empty to show after ordered items."
  }
};

// Clears the website's cached CMS content after every save or delete (see lib/cms.ts).
const revalidateHooks = {
  afterChange: [
    ({ doc }) => {
      revalidateCmsContent();
      return doc;
    }
  ],
  afterDelete: [
    ({ doc }) => {
      revalidateCmsContent();
      return doc;
    }
  ]
};

const imageFields = [
  {
    name: "image",
    type: "upload",
    relationTo: "media",
    admin: {
      description: "Optional uploaded image. If empty, the external image URL is used."
    }
  },
  {
    name: "externalImageUrl",
    type: "text",
    label: "External image URL"
  }
];

const Users = {
  slug: "users",
  auth: true,
  admin: {
    useAsTitle: "email"
  },
  fields: []
};

const Media = {
  slug: "media",
  hooks: revalidateHooks,
  access: {
    // Uploaded images and PDFs are shown on the public website.
    read: () => true
  },
  upload: {
    staticDir: process.env.MEDIA_DIR || path.resolve(process.cwd(), "public/media")
  },
  admin: {
    useAsTitle: "filename"
  },
  fields: [
    {
      name: "alt",
      type: "text"
    }
  ]
};

const Products = {
  slug: "products",
  hooks: revalidateHooks,
  admin: {
    defaultColumns: ["title", "category", "sortOrder", "slug"],
    useAsTitle: "title"
  },
  fields: [
    { name: "title", type: "text", required: true },
    sortOrderField,
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "category", type: "text", required: true },
    { name: "summary", type: "textarea", required: true },
    ...imageFields,
    {
      name: "specs",
      type: "array",
      fields: [
        { name: "label", type: "text", required: true },
        { name: "value", type: "text", required: true }
      ]
    },
    textArrayField("applications"),
    {
      name: "datasheet",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Optional uploaded datasheet. If empty, the static datasheet URL is used."
      }
    },
    {
      name: "datasheetUrl",
      type: "text",
      label: "Static datasheet URL"
    }
  ]
};

const Services = {
  slug: "services",
  hooks: revalidateHooks,
  admin: {
    defaultColumns: ["title", "sortOrder", "slug"],
    useAsTitle: "title"
  },
  fields: [
    { name: "title", type: "text", required: true },
    sortOrderField,
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "summary", type: "textarea", required: true },
    ...imageFields,
    textArrayField("scope", "Technical scope"),
    textArrayField("standards", "Standards followed"),
    textArrayField("relatedProducts", "Related products")
  ]
};

const Projects = {
  slug: "projects",
  hooks: revalidateHooks,
  admin: {
    defaultColumns: ["title", "status", "client"],
    useAsTitle: "title"
  },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "status",
      type: "select",
      required: true,
      options: ["Completed", "Ongoing"]
    },
    { name: "client", type: "text", required: true },
    { name: "location", type: "text", required: true },
    { name: "scope", type: "textarea", required: true },
    { name: "category", type: "text", required: true },
    ...imageFields
  ]
};

const News = {
  slug: "news",
  hooks: revalidateHooks,
  admin: {
    defaultColumns: ["title", "date"],
    useAsTitle: "title"
  },
  fields: [
    { name: "title", type: "text", required: true },
    { name: "date", type: "text", required: true },
    { name: "summary", type: "textarea", required: true }
  ]
};

const Partners = {
  slug: "partners",
  hooks: revalidateHooks,
  admin: {
    defaultColumns: ["name", "category"],
    useAsTitle: "name"
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "category", type: "text", required: true },
    { name: "summary", type: "textarea", required: true },
    { name: "url", type: "text" }
  ]
};

const Documents = {
  slug: "documents",
  hooks: revalidateHooks,
  admin: {
    defaultColumns: ["title", "type"],
    useAsTitle: "title"
  },
  fields: [
    { name: "title", type: "text", required: true },
    { name: "type", type: "text", required: true },
    { name: "description", type: "textarea", required: true },
    {
      name: "file",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Optional uploaded file. If empty, the static URL is used."
      }
    },
    {
      name: "href",
      type: "text",
      label: "Static document URL"
    }
  ]
};

const Inquiries = {
  slug: "inquiries",
  labels: {
    singular: "Inquiry",
    plural: "Inquiries"
  },
  access: {
    // Created only by the website's contact form (server-side); staff can read and manage them.
    create: () => false
  },
  admin: {
    defaultColumns: ["name", "inquiryType", "email", "phone", "createdAt"],
    useAsTitle: "name"
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "organization", type: "text" },
    { name: "email", type: "email", required: true },
    { name: "phone", type: "text" },
    { name: "inquiryType", type: "text", label: "Inquiry type" },
    { name: "message", type: "textarea", required: true },
    {
      name: "status",
      type: "select",
      defaultValue: "New",
      options: ["New", "In progress", "Closed"],
      admin: {
        position: "sidebar"
      }
    }
  ]
};

const SiteSettings = {
  slug: "siteSettings",
  label: "Site settings",
  hooks: {
    afterChange: revalidateHooks.afterChange
  },
  fields: [
    {
      name: "company",
      type: "group",
      fields: [
        { name: "name", type: "text", required: true },
        { name: "shortName", type: "text", required: true },
        { name: "tagline", type: "text", required: true },
        { name: "email", type: "email", required: true },
        { name: "phone", type: "text", required: true },
        { name: "secondaryPhone", type: "text", required: true },
        { name: "whatsapp", type: "text", required: true },
        { name: "address", type: "textarea", required: true },
        { name: "mapQuery", type: "text", required: true },
        { name: "profileUrl", type: "text", required: true }
      ]
    },
    {
      name: "home",
      type: "group",
      label: "Home page",
      fields: [
        { name: "heroEyebrow", type: "text", label: "Hero eyebrow (small text above the headline)" },
        {
          name: "heroDescription",
          type: "textarea",
          label: "Hero description",
          admin: {
            description: "The headline itself is the company tagline above."
          }
        }
      ]
    },
    {
      name: "stats",
      type: "array",
      fields: [
        { name: "label", type: "text", required: true },
        { name: "value", type: "text", required: true }
      ]
    },
    textArrayField("values"),
    {
      name: "companyProfile",
      type: "group",
      fields: [
        { name: "legalName", type: "text", required: true },
        { name: "registrationPlace", type: "text", required: true },
        { name: "office", type: "textarea", required: true },
        { name: "mission", type: "textarea", required: true },
        { name: "vision", type: "textarea", required: true },
        { name: "objective", type: "textarea", required: true },
        textArrayField("management"),
        textArrayField("equipment")
      ]
    }
  ]
};

export default buildConfig({
  admin: {
    suppressHydrationWarning: true,
    user: Users.slug
  },
  collections: [Users, Media, Products, Services, Projects, News, Partners, Documents, Inquiries],
  db: postgresAdapter({
    pool: {
      connectionString: parsedDatabaseUrl.toString(),
      ssl: databaseSsl
    },
    // Development syncs the schema automatically; production applies the files in
    // ./migrations on startup. After changing collections run: npm run cms:migrate:create
    push: process.env.NODE_ENV !== "production",
    prodMigrations: migrations
  }),
  editor: lexicalEditor(),
  // A brand-new database gets the starter content from ./data on first start, so the site
  // is never blank. Set AUTO_SEED=false to turn this off.
  onInit: async (payload) => {
    if (process.env.AUTO_SEED === "false") return;
    try {
      const { isContentEmpty, seedContent } = await import("./lib/seed.ts");
      if (await isContentEmpty(payload)) {
        payload.logger.info("Empty database: loading starter content");
        await seedContent(payload);
        payload.logger.info("Starter content loaded");
      }
    } catch (error) {
      payload.logger.error({ err: error, msg: "Loading starter content failed" });
    }
  },
  globals: [SiteSettings],
  plugins: [
    s3Storage({
      enabled: useS3,
      collections: {
        media: true
      },
      bucket: process.env.S3_BUCKET || "",
      config: {
        endpoint: process.env.S3_ENDPOINT || undefined,
        region: process.env.S3_REGION || "us-east-1",
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || ""
        }
      }
    })
  ],
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",
  secret: payloadSecret || "local-payload-secret-for-development-only",
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts")
  }
});
