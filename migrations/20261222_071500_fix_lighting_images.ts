import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

// Data-only migration: the original lighting photo was removed from Unsplash (404).
// Only rows still pointing at the old URL are changed, so editor changes are kept.
const OLD = "https://images.unsplash.com/photo-1542776600-e921421a1ffb?auto=format&fit=crop&w=1200&q=80";
const PRODUCT = "https://images.unsplash.com/photo-1673159109499-990e482907c2?auto=format&fit=crop&w=1200&q=80";
const PROJECT = "https://images.unsplash.com/photo-1730424629187-e94e02b52f04?auto=format&fit=crop&w=1200&q=80";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`UPDATE "products" SET "external_image_url" = ${PRODUCT} WHERE "external_image_url" = ${OLD};`);
  await db.execute(sql`UPDATE "projects" SET "external_image_url" = ${PROJECT} WHERE "external_image_url" = ${OLD};`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`UPDATE "products" SET "external_image_url" = ${OLD} WHERE "external_image_url" = ${PRODUCT};`);
  await db.execute(sql`UPDATE "projects" SET "external_image_url" = ${OLD} WHERE "external_image_url" = ${PROJECT};`);
}
