import { createFileRoute } from "@tanstack/react-router";
import { CatalogHeader } from "@/components/catalog-header";
import { JuiceGrid } from "@/components/juice-grid";
import { PageShell } from "@/components/page-shell";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";

const page = site.pages.produtos;

export const Route = createFileRoute("/produtos")({
  head: () => pageHead({ title: "Produtos", description: page.metaDescription, path: "/produtos" }),
  component: Produtos,
});

function Produtos() {
  return (
    <PageShell>
      <div className="band band-surface">
        <section className="section catalog-section" aria-label="Catálogo de sucos">
          <CatalogHeader as="h1" />
          <JuiceGrid mode="catalog" />
        </section>
      </div>
    </PageShell>
  );
}
