import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/lead-form";
import { PageShell } from "@/components/page-shell";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

const page = site.pages.restaurantes;

export const Route = createFileRoute("/restaurantes")({
  head: () =>
    pageHead({
      title: "Para restaurantes",
      description: page.metaDescription,
      path: "/restaurantes",
    }),
  component: Restaurantes,
});

function Restaurantes() {
  return (
    <PageShell>
      <section className="page-intro split">
        <div>
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p className="lede">{page.description}</p>
          <Button asChild variant="prados" size="pill">
            <a href={whatsappLink(site.messages.tasting)} target="_blank" rel="noopener noreferrer">
              {site.cta.tasting}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
        <img
          className="split-image"
          src={page.image.src}
          alt={page.image.alt}
          width={page.image.width}
          height={page.image.height}
          loading="lazy"
        />
      </section>

      <div className="band band-alt">
        <section className="section" aria-labelledby="objection-title">
          <h2 id="objection-title" className="section-title">
            {page.objectionTitle}
          </h2>
          <p className="lede">{page.objectionIntro}</p>
          <ul className="benefits-grid">
            {page.points.map((point) => (
              <li key={point.title} className="benefit-card">
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="section form-section" aria-labelledby="form-title">
        <h2 id="form-title" className="section-title">
          {page.formTitle}
        </h2>
        <p className="lede">{page.formText}</p>
        <LeadForm />
      </section>
    </PageShell>
  );
}
