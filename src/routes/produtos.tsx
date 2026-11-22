import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/page-shell";
import { ProductList } from "@/components/product-list";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

const page = site.pages.produtos;

export const Route = createFileRoute("/produtos")({
  head: () => pageHead({ title: "Produtos", description: page.metaDescription, path: "/produtos" }),
  component: Produtos,
});

function Produtos() {
  return (
    <PageShell>
      <section className="page-intro">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p className="lede">{page.description}</p>
      </section>
      <section className="section" aria-label="Lista de produtos">
        <ProductList headingLevel={2} />
        <p className="wholesale-note">{site.pricing.wholesaleNote}</p>
        <div className="section-action">
          <Button asChild variant="prados" size="pill">
            <a href={whatsappLink(site.messages.catalog)} target="_blank" rel="noopener noreferrer">
              {page.cta}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
