import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/page-shell";
import { RatingBadge } from "@/components/rating-badge";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { getChannels } from "@/lib/channels";

const page = site.pages["onde-comprar"];

export const Route = createFileRoute("/onde-comprar")({
  head: () =>
    pageHead({
      title: "Onde comprar",
      description: page.metaDescription,
      path: "/onde-comprar",
    }),
  component: OndeComprar,
});

function OndeComprar() {
  const channels = getChannels();
  return (
    <PageShell>
      <section className="page-intro">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p className="lede">{page.description}</p>
      </section>
      <section className="section" aria-label="Canais de compra">
        <ul className="channel-grid">
          {channels.map((channel) => (
            <li key={channel.id} className="channel-card">
              <h2>{channel.title}</h2>
              <p>{channel.text}</p>
              <div className="channel-action">
                <Button asChild variant="prados" size="pill">
                  <a href={channel.href} target="_blank" rel="noopener noreferrer">
                    {channel.cta}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
                {channel.rating && <RatingBadge entry={channel.rating} link={false} />}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="section" aria-labelledby="address-title">
        <h2 id="address-title" className="section-title">
          {site.addressTitle}
        </h2>
        <address className="address">{site.addressLine}</address>
      </section>
    </PageShell>
  );
}
