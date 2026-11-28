import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CatalogHeader } from "@/components/catalog-header";
import { IllustrationSlot } from "@/components/illustration-slot";
import { JuiceGrid } from "@/components/juice-grid";
import { LoyaltyStrip } from "@/components/loyalty/loyalty-strip";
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
          <div className="hero-art" data-float>
            <div className="hero-disc parallax-slow" aria-hidden="true" />
            <div className="hero-copo parallax">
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

      {/* 2b. Restaurantes: foco de conversão */}
      <section className="section restaurants" aria-labelledby="restaurants-title">
        <div className="restaurants-copy">
          <p className="eyebrow">{home.restaurants.eyebrow}</p>
          <h2 id="restaurants-title" className="section-title">
            {home.restaurants.title}
          </h2>
          <p className="lede">{home.restaurants.text}</p>
          <ul className="restaurants-points">
            {home.restaurants.points.map((point) => (
              <li key={point.title} className="reveal">
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </li>
            ))}
          </ul>
          <div className="hero-actions">
            <Button asChild variant="prados" size="pill">
              <a href={tasting} target="_blank" rel="noopener noreferrer">
                {home.restaurants.cta}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="outline" size="pill" className="hero-secondary">
              <Link to="/produtos">{home.restaurants.secondary}</Link>
            </Button>
          </div>
        </div>
        <div className="restaurants-art" aria-hidden="true">
          <div className="restaurants-disc parallax-slow" />
          {(
            [
              ["laranja-5l", "bottle-back parallax-slow"],
              ["laranja-1l", "bottle-mid parallax"],
              ["laranja-300ml", "bottle-front parallax-fast"],
            ] as const
          ).map(([id, cls]) => {
            const p = site.products.find((x) => x.id === id);
            return p?.image ? (
              <img
                key={id}
                className={`restaurants-bottle ${cls}`}
                src={p.image.src}
                alt=""
                width={p.image.width}
                height={p.image.height}
                loading="lazy"
                decoding="async"
              />
            ) : null;
          })}
        </div>
      </section>

      {/* 3. Catálogo: cards individuais por sabor */}
      <div className="band band-surface">
        <section className="section catalog-section" aria-labelledby="flavors-title">
          <CatalogHeader as="h2" id="flavors-title" />
          <JuiceGrid mode="home" />
        </section>
      </div>

      {/* 3b. Programa de fidelidade (demonstração) */}
      <LoyaltyStrip />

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
              <li key={step.title} className="reveal">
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
        <Button asChild variant="prados" size="pill" className="band-cta">
          <a href={tasting} target="_blank" rel="noopener noreferrer">
            {home.band.cta}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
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
