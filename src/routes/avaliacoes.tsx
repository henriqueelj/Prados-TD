import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { ReviewsSection } from "@/components/reviews-section";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";

const page = site.pages.avaliacoes;

export const Route = createFileRoute("/avaliacoes")({
  head: () =>
    pageHead({ title: "Avaliações", description: page.metaDescription, path: "/avaliacoes" }),
  component: Avaliacoes,
});

function Avaliacoes() {
  return (
    <PageShell>
      <section className="page-intro">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p className="lede">{page.description}</p>
      </section>
      <ReviewsSection variant="page" />
    </PageShell>
  );
}
