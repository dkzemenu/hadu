import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { getSiteSettings } from "@/lib/cms";
import { telHref, whatsappHref } from "@/lib/contact-links";
import { ContactForm } from "./contact-form";

export const metadata = {
  title: "Contact"
};

export default async function ContactPage() {
  const { company } = await getSiteSettings();
  const mapSrc = company.mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(company.mapQuery)}&output=embed` : "";
  const whatsapp = whatsappHref(company.whatsapp);

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Request a quotation or share your tender requirement"
        description="Send project scope, BOQ, product specifications, or document requests."
      />
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="rounded-lg border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold text-navy">Office contact</h2>
              <div className="mt-6 grid gap-4 text-slate-700">
                <ContactLine icon={<MapPin />} text={company.address} />
                <ContactLine icon={<Phone />} text={company.phone} href={company.phone ? telHref(company.phone) : undefined} />
                <ContactLine icon={<Phone />} text={company.secondaryPhone} href={company.secondaryPhone ? telHref(company.secondaryPhone) : undefined} />
                <ContactLine icon={<Mail />} text={company.email} href={company.email ? `mailto:${company.email}` : undefined} />
              </div>
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener"
                  className="focus-ring mt-7 inline-flex items-center gap-2 rounded-md bg-teal px-5 py-3 text-sm font-bold text-white hover:bg-teal-hover"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp Quick Contact
                </a>
              ) : null}
            </div>
            {mapSrc ? (
              <iframe title={`${company.name} location map`} src={mapSrc} className="mt-6 h-72 w-full rounded-lg border border-slate-200" loading="lazy" />
            ) : null}
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}

function ContactLine({ icon, text, href }: { icon: React.ReactNode; text: string; href?: string }) {
  if (!text) return null;

  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-teal [&_svg]:h-5 [&_svg]:w-5" aria-hidden="true">
        {icon}
      </span>
      {href ? (
        <a href={href} className="break-all hover:text-teal">
          {text}
        </a>
      ) : (
        <span>{text}</span>
      )}
    </div>
  );
}
