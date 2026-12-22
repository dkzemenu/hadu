import { ProductCard } from "@/components/cards";
import { EmptyState } from "@/components/empty-state";
import { PageHero } from "@/components/page-hero";
import { getProducts } from "@/lib/cms";

export const metadata = {
  title: "Products"
};

export default async function ProductsPage() {
  const products = await getProducts();
  const categories = [...new Set(products.map((product) => product.category))];

  return (
    <>
      <PageHero
        eyebrow="Product catalog"
        title="Technical products organized for specifications and quotations"
        description="The catalog supports procurement teams with category browsing, technical specifications, downloadable datasheets, and direct quote requests."
      />
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap gap-3">
            {categories.map((category) => (
              <span key={category} className="rounded-full bg-cloud px-4 py-2 text-sm font-bold text-navy">
                {category}
              </span>
            ))}
          </div>
          {products.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </div>
      </section>
    </>
  );
}
