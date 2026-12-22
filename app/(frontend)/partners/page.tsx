import { EmptyState } from "@/components/empty-state";
import { PageHero } from "@/components/page-hero";
import { getPartners } from "@/lib/cms";

export const metadata = {
  title: "Partners"
};

export default async function PartnersPage() {
  const partners = await getPartners();

  return (
    <>
      <PageHero
        eyebrow="Partners"
        title="Manufacturer and supplier relationships that support technical delivery"
        description="Hadu works with manufacturers and suppliers across electrical, energy, and laboratory categories to source reliable, specification-compliant equipment."
      />
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">{partners.length === 0 ? <EmptyState /> : null}</div>
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          {partners.map((partner) => (
            <article key={partner.name} className="rounded-lg border border-slate-200 bg-white p-7 shadow-sm">
              <div className="grid h-16 w-16 place-items-center rounded-md bg-navy text-xl font-black text-white">{partner.name.slice(0, 2).toUpperCase()}</div>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-teal">{partner.category}</p>
              <h2 className="mt-2 text-2xl font-bold text-navy">{partner.name}</h2>
              <p className="mt-3 leading-7 text-slate-600">{partner.summary}</p>
              {partner.url ? (
                <a href={partner.url} target="_blank" rel="noopener" className="mt-5 inline-block font-bold text-teal">
                  Read More
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
