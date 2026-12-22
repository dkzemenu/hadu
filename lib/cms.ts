import "server-only";

import config from "@payload-config";
import { products as productSeedOrder } from "@/data/products";
import { services as serviceSeedOrder } from "@/data/services";
import { company as defaultCompany, companyProfile as defaultProfile, home as defaultHome } from "@/data/site";
import { CMS_CACHE_TAG } from "@/lib/cms-cache";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import { cache } from "react";
import type { Company, CompanyProfile, HomeContent, NewsItem, Partner, Product, Project, Service, SiteSettings, Stat, TenderDocument } from "@/lib/content-types";

// CMS reads are cached across requests and cleared by the collection hooks in
// payload.config.js whenever an editor saves or deletes content. The time limit is a fallback.
const CACHE_SECONDS = 3600;

function cached<Args extends unknown[], Result>(key: string, load: (...args: Args) => Promise<Result>) {
  // react cache() dedupes within one request; unstable_cache shares results between requests.
  return cache(unstable_cache(load, ["cms", key], { revalidate: CACHE_SECONDS, tags: [CMS_CACHE_TAG] }));
}

type PayloadMedia = {
  url?: null | string;
};

type ValueRow = {
  value?: null | string;
};

type SpecRow = {
  label?: null | string;
  value?: null | string;
};

type ProductDoc = {
  applications?: null | ValueRow[];
  category?: null | string;
  datasheet?: null | PayloadMedia | number | string;
  datasheetUrl?: null | string;
  externalImageUrl?: null | string;
  image?: null | PayloadMedia | number | string;
  slug?: null | string;
  sortOrder?: null | number;
  specs?: null | SpecRow[];
  summary?: null | string;
  title?: null | string;
};

type ServiceDoc = {
  externalImageUrl?: null | string;
  image?: null | PayloadMedia | number | string;
  relatedProducts?: null | ValueRow[];
  scope?: null | ValueRow[];
  slug?: null | string;
  sortOrder?: null | number;
  standards?: null | ValueRow[];
  summary?: null | string;
  title?: null | string;
};

type ProjectDoc = {
  category?: null | string;
  client?: null | string;
  externalImageUrl?: null | string;
  image?: null | PayloadMedia | number | string;
  location?: null | string;
  scope?: null | string;
  status?: null | "Completed" | "Ongoing";
  title?: null | string;
};

type NewsDoc = {
  date?: null | string;
  summary?: null | string;
  title?: null | string;
};

type PartnerDoc = {
  category?: null | string;
  name?: null | string;
  summary?: null | string;
  url?: null | string;
};

type DocumentDoc = {
  description?: null | string;
  file?: null | PayloadMedia | number | string;
  href?: null | string;
  title?: null | string;
  type?: null | string;
};

type SiteSettingsDoc = {
  company?: Partial<Company>;
  home?: null | Partial<HomeContent>;
  companyProfile?: Partial<Omit<CompanyProfile, "equipment" | "management">> & {
    equipment?: null | ValueRow[];
    management?: null | ValueRow[];
  };
  stats?: null | Partial<Stat>[];
  values?: null | ValueRow[];
};

async function getCMS() {
  return getPayload({ config });
}

function arrayValues(rows?: null | ValueRow[]) {
  return rows?.map((row) => row.value).filter((value): value is string => Boolean(value)) ?? [];
}

function mediaUrl(media: PayloadMedia | number | string | null | undefined, fallback = "") {
  if (media && typeof media === "object" && typeof media.url === "string") {
    return media.url;
  }

  return fallback;
}

// Editors set "Display order" in the admin. Items without one fall back to the original
// seed order, then to creation order (Array.prototype.sort is stable).
function sortByDisplayOrder<T extends { slug?: null | string; sortOrder?: null | number }>(docs: T[], seedOrder: string[]) {
  const seedIndex = new Map(seedOrder.map((slug, position) => [slug, position]));
  const rank = (doc: T) => [doc.sortOrder ?? Number.MAX_SAFE_INTEGER, seedIndex.get(doc.slug ?? "") ?? Number.MAX_SAFE_INTEGER];
  return [...docs].sort((first, second) => {
    const [firstOrder, firstSeed] = rank(first);
    const [secondOrder, secondSeed] = rank(second);
    return firstOrder - secondOrder || firstSeed - secondSeed;
  });
}

function mapProduct(doc: ProductDoc): Product {
  return {
    slug: doc.slug ?? "",
    category: doc.category ?? "",
    title: doc.title ?? "",
    summary: doc.summary ?? "",
    specs: Object.fromEntries((doc.specs ?? []).map((spec) => [spec.label ?? "", spec.value ?? ""]).filter(([label]) => Boolean(label))),
    applications: arrayValues(doc.applications),
    datasheet: mediaUrl(doc.datasheet, doc.datasheetUrl ?? ""),
    image: mediaUrl(doc.image, doc.externalImageUrl ?? "")
  };
}

function mapService(doc: ServiceDoc): Service {
  return {
    slug: doc.slug ?? "",
    title: doc.title ?? "",
    summary: doc.summary ?? "",
    scope: arrayValues(doc.scope),
    standards: arrayValues(doc.standards),
    relatedProducts: arrayValues(doc.relatedProducts),
    image: mediaUrl(doc.image, doc.externalImageUrl ?? "")
  };
}

function mapProject(doc: ProjectDoc): Project {
  return {
    title: doc.title ?? "",
    status: doc.status ?? "Completed",
    client: doc.client ?? "",
    location: doc.location ?? "",
    scope: doc.scope ?? "",
    category: doc.category ?? "",
    image: mediaUrl(doc.image, doc.externalImageUrl ?? "")
  };
}

function mapNews(doc: NewsDoc): NewsItem {
  return {
    title: doc.title ?? "",
    date: doc.date ?? "",
    summary: doc.summary ?? ""
  };
}

function mapPartner(doc: PartnerDoc): Partner {
  return {
    name: doc.name ?? "",
    category: doc.category ?? "",
    summary: doc.summary ?? "",
    url: doc.url ?? undefined
  };
}

function mapDocument(doc: DocumentDoc): TenderDocument {
  return {
    title: doc.title ?? "",
    type: doc.type ?? "",
    description: doc.description ?? "",
    href: mediaUrl(doc.file, doc.href ?? "")
  };
}

export const getProducts = cached("products", async (): Promise<Product[]> => {
  const payload = await getCMS();
  const result = await payload.find({ collection: "products", limit: 100, sort: "createdAt" });
  return sortByDisplayOrder(
    result.docs as ProductDoc[],
    productSeedOrder.map((product) => product.slug)
  ).map(mapProduct);
});

export const getProductBySlug = cached("product", async (slug: string): Promise<Product | null> => {
  const payload = await getCMS();
  const result = await payload.find({
    collection: "products",
    limit: 1,
    where: {
      slug: {
        equals: slug
      }
    }
  });
  const doc = result.docs[0];
  return doc ? mapProduct(doc as ProductDoc) : null;
});

export const getServices = cached("services", async (): Promise<Service[]> => {
  const payload = await getCMS();
  const result = await payload.find({ collection: "services", limit: 100, sort: "createdAt" });
  return sortByDisplayOrder(
    result.docs as ServiceDoc[],
    serviceSeedOrder.map((service) => service.slug)
  ).map(mapService);
});

export const getServiceBySlug = cached("service", async (slug: string): Promise<Service | null> => {
  const payload = await getCMS();
  const result = await payload.find({
    collection: "services",
    limit: 1,
    where: {
      slug: {
        equals: slug
      }
    }
  });
  const doc = result.docs[0];
  return doc ? mapService(doc as ServiceDoc) : null;
});

export const getProjects = cached("projects", async (): Promise<Project[]> => {
  const payload = await getCMS();
  const result = await payload.find({ collection: "projects", limit: 100, sort: "createdAt" });
  return result.docs.map((doc) => mapProject(doc as ProjectDoc));
});

export const getNewsItems = cached("news", async (): Promise<NewsItem[]> => {
  const payload = await getCMS();
  const result = await payload.find({ collection: "news", limit: 100, sort: "-createdAt" });
  return result.docs.map((doc) => mapNews(doc as NewsDoc));
});

export const getPartners = cached("partners", async (): Promise<Partner[]> => {
  const payload = await getCMS();
  const result = await payload.find({ collection: "partners", limit: 100, sort: "createdAt" });
  return result.docs.map((doc) => mapPartner(doc as PartnerDoc));
});

export const getTenderDocuments = cached("documents", async (): Promise<TenderDocument[]> => {
  const payload = await getCMS();
  const result = await payload.find({ collection: "documents", limit: 100, sort: "createdAt" });
  return result.docs.map((doc) => mapDocument(doc as DocumentDoc));
});

export const getSiteSettings = cached("siteSettings", async (): Promise<SiteSettings> => {
  const payload = await getCMS();
  const settings = (await payload.findGlobal({ slug: "siteSettings" })) as SiteSettingsDoc;
  const company = settings.company ?? {};
  const profile = settings.companyProfile ?? {};

  const home = settings.home ?? {};

  // Empty fields fall back to the starter content in ./data, so the site never shows blanks.
  return {
    company: {
      name: company.name || defaultCompany.name,
      shortName: company.shortName || defaultCompany.shortName,
      tagline: company.tagline || defaultCompany.tagline,
      email: company.email || defaultCompany.email,
      phone: company.phone || defaultCompany.phone,
      secondaryPhone: company.secondaryPhone ?? defaultCompany.secondaryPhone,
      whatsapp: company.whatsapp || defaultCompany.whatsapp,
      address: company.address || defaultCompany.address,
      mapQuery: company.mapQuery || defaultCompany.mapQuery,
      profileUrl: company.profileUrl || defaultCompany.profileUrl
    },
    home: {
      heroEyebrow: home.heroEyebrow || defaultHome.heroEyebrow,
      heroDescription: home.heroDescription || defaultHome.heroDescription
    },
    stats: settings.stats?.map((stat) => ({ label: stat.label ?? "", value: stat.value ?? "" })).filter((stat) => stat.label && stat.value) ?? [],
    values: arrayValues(settings.values),
    companyProfile: {
      legalName: profile.legalName || defaultProfile.legalName,
      registrationPlace: profile.registrationPlace || defaultProfile.registrationPlace,
      office: profile.office || defaultProfile.office,
      mission: profile.mission || defaultProfile.mission,
      vision: profile.vision || defaultProfile.vision,
      objective: profile.objective || defaultProfile.objective,
      management: arrayValues(profile.management),
      equipment: arrayValues(profile.equipment)
    }
  };
});

export type InquiryInput = {
  email: string;
  inquiryType: string;
  message: string;
  name: string;
  organization: string;
  phone: string;
};

export async function createInquiry(data: InquiryInput) {
  const payload = await getCMS();
  await payload.create({ collection: "inquiries", data });
}
