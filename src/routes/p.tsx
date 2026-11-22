import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/page-shell";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { cleanOrigin, partnerMessage, whatsappLink } from "@/lib/whatsapp";

const page = site.pages.p;

/** Rota curta para QR code de cartões em parceiros: /p?o=nome-do-parceiro */
export const Route = createFileRoute("/p")({
  validateSearch: (search: Record<string, unknown>): { o?: string } => {
    const o = cleanOrigin(search["o"]);
    return o ? { o } : {};
  },
  head: () =>
    pageHead({ title: "Conheça a Prados", description: page.metaDescription, path: "/p" }),
  component: Partner,
});

function Partner() {
  const { o } = Route.useSearch();
  return (
    <PageShell>
      <section className="page-intro">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p className="lede">{page.description}</p>
        <div className="hero-actions">
          <Button asChild variant="prados" size="pill">
            <Link to="/produtos">{page.catalogCta}</Link>
          </Button>
          <Button asChild variant="outline" size="pill" className="hero-secondary">
            <a href={whatsappLink(partnerMessage(o))} target="_blank" rel="noopener noreferrer">
              {page.whatsappCta}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
