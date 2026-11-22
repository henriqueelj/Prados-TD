import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/lead-form";
import { PageShell } from "@/components/page-shell";
import { RatingBadge } from "@/components/rating-badge";
import { getRating } from "@/lib/ratings";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

const page = site.pages.contato;

export const Route = createFileRoute("/contato")({
  head: () => pageHead({ title: "Contato", description: page.metaDescription, path: "/contato" }),
  component: Contato,
});

function Contato() {
  const google = getRating("google");
  return (
    <PageShell>
      <section className="page-intro">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p className="lede">{page.description}</p>
        <Button asChild variant="prados" size="pill">
          <a href={whatsappLink(site.messages.contact)} target="_blank" rel="noopener noreferrer">
            {page.cta}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
        <ul className="contact-list">
          <li>Telefone e WhatsApp: {site.phone}</li>
          {site.instagram && (
            <li>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
          )}
          {site.hours && <li>{site.hours}</li>}
        </ul>
        {google && (
          <div className="contact-rating">
            <RatingBadge entry={google} />
          </div>
        )}
      </section>

      <div className="band band-alt">
        <section className="section" aria-labelledby="map-title">
          <h2 id="map-title" className="section-title">
            {site.addressTitle}
          </h2>
          <address className="address">{site.addressLine}</address>
          <div className="map-frame">
            <iframe
              src={site.maps.embedUrl}
              title={site.maps.title}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="section-action section-action-start">
            <Button asChild variant="prados" size="pill">
              <a href={site.maps.searchUrl} target="_blank" rel="noopener noreferrer">
                {site.cta.directions}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>
      </div>

      <section className="section form-section" aria-labelledby="form-title">
        <h2 id="form-title" className="section-title">
          {site.pages.restaurantes.formTitle}
        </h2>
        <p className="lede">{site.pages.restaurantes.formText}</p>
        <LeadForm />
      </section>
    </PageShell>
  );
}
