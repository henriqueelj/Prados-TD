import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CatalogHeader } from "@/components/catalog-header";
import { IllustrationSlot } from "@/components/illustration-slot";
import { JuiceGrid } from "@/components/juice-grid";
import { PageShell } from "@/components/page-shell";
import { PhotoBand } from "@/components/photo-band";
import { RatingBadge } from "@/components/rating-badge";
import { ReviewsSection } from "@/components/reviews-section";
import { Button } from "@/components/ui/button";
import { getRating } from "@/lib/ratings";
import { jsonLdScript, localBusinessJsonLd, pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead({
      title: `${site.pages.home.title} | ${site.name}`,
      description: site.pages.home.description,
      path: "/",
      fullTitle: true,
    }),
    scripts: [jsonLdScript(localBusinessJsonLd())],
  }),
  component: Index,
});

function Index() {
  const { hero, home } = site;
  const google = getRating("google");
  const tasting = whatsappLink(site.messages.tasting);
  return (
    <PageShell>
      {/* 1. Hero */}
      <div className="band band-plain">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy fade-in">
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1 id="hero-title">
              {hero.title} <span>{hero.accent}</span>
            </h1>
            <p className="hero-subtitle">{hero.subtitle}</p>
            <div className="hero-actions">
              <Button asChild variant="prados" size="pill">
                <Link to="/contato">
                  {hero.restaurantCta}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="pill" className="hero-secondary">
                <Link to="/produtos">{hero.buyCta}</Link>
              </Button>
            </div>
          </div>
          <div className="hero-art parallax">
            <div className="hero-copo">
              <IllustrationSlot name="hero" />
              <img
                src={hero.image.src}
                alt={hero.image.alt}
                width={hero.image.width}
                height={hero.image.height}
                fetchPriority="high"
              />
            </div>
          </div>
        </section>
      </div>

      {/* 2. Prova social (nota real do Google) -> leva às avaliações */}
      {google && (
        <div className="band band-plain">
          <section className="social-proof" aria-label="Avaliações dos clientes">
            <ul>
              <li>
                <RatingBadge entry={google} href="#avaliacoes" />
              </li>
            </ul>
          </section>
        </div>
      )}

      {/* 3. Catálogo: cards individuais por sabor */}
      <div className="band band-surface">
        <section className="section catalog-section" aria-labelledby="flavors-title">
          <CatalogHeader as="h2" id="flavors-title" />
          <JuiceGrid mode="home" />
        </section>
      </div>

      {/* 4. Como fazemos + ilustração */}
      <section id={home.process.id} className="section split-block" aria-labelledby="process-title">
        <div className="split-text">
          <p className="eyebrow">{home.process.eyebrow}</p>
          <h2 id="process-title" className="section-title">
            {home.process.title}
          </h2>
          <p className="lede">{home.process.description}</p>
          <ol className="process-list">
            {home.process.steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="process-note">
            <strong>{home.process.coldChainTitle}.</strong> {home.process.coldChainText}
          </p>
        </div>
        <IllustrationSlot name="process" />
      </section>

      {/* 5. Faixa do pomar: texto à direita, sem sujeito da foto coberto */}
      <PhotoBand name="orchard" side="right">
        <h2 className="photo-band-title">{home.band.title}</h2>
        <p>{home.band.text}</p>
        <a className="btn-forest" href={`#${home.process.id}`}>
          {home.band.cta}
          <ArrowRight aria-hidden="true" />
        </a>
      </PhotoBand>

      {/* 6. Avaliações (no lugar de "Onde comprar") + onde estamos */}
      <ReviewsSection variant="home" />

      {/* 7. Segunda faixa: texto à esquerda (a jarra fica à direita) */}
      <PhotoBand name="breakfast" side="left">
        <h2 className="photo-band-title">{home.finalCta.title}</h2>
        <p>{home.finalCta.text}</p>
        <Link className="btn-forest" to="/contato">
          {home.finalCta.cta}
          <ArrowRight aria-hidden="true" />
        </Link>
      </PhotoBand>
    </PageShell>
  );
}
