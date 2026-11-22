import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { ProductList } from "@/components/product-list";
import { RatingBadge } from "@/components/rating-badge";
import { formatPrice } from "@/lib/format";
import { getRating, getRatings, ratingAriaLabel, ratingText } from "@/lib/ratings";
import { localBusinessJsonLd } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { routeTree } from "@/routeTree.gen";

const original = {
  showPrices: site.showPrices,
  ifood: site.channels.ifood,
  noveNove: site.channels.noveNove,
  ratings: structuredClone(site.ratings),
};

afterEach(() => {
  cleanup();
  site.showPrices = original.showPrices;
  site.channels.ifood = original.ifood;
  site.channels.noveNove = original.noveNove;
  site.ratings.google = { ...original.ratings.google };
  site.ratings.ifood = { ...original.ratings.ifood };
  site.ratings.ninetynine = { ...original.ratings.ninetynine };
});

const money = (value: number) => formatPrice(value).replace(/\s/g, " ");

function dom(markup: string): HTMLElement {
  const el = document.createElement("div");
  el.innerHTML = markup;
  return el;
}

describe("Catálogo", () => {
  it("agrupa por categoria, como na fonte (99Food)", () => {
    expect(site.catalog.map((c) => c.id)).toEqual(["suco-de-laranja", "novos-sabores"]);
    expect(site.catalog[0]?.description).toBe(
      "Suco 100% natural, sem conservantes, água ou açúcar adicionados",
    );
    expect(site.catalog[1]?.description).toBe(
      "Feito com polpa de frutas, não fermentado, não alcoólico, sem glúten",
    );
  });

  it("laranja tem os 5 tamanhos com os preços de delivery", () => {
    const laranja = site.catalog[0]?.products[0];
    expect(laranja?.name).toBe("Laranja");
    expect(laranja?.sizes).toEqual([
      { size: "300 ml", price: 8.75 },
      { size: "1 litro", price: 20.25 },
      { size: "2 litros", price: 35.1 },
      { size: "3,2 litros", price: 55.35 },
      { size: "5 litros", price: 67.5 },
    ]);
  });

  it("goiaba e caju: 1 litro a R$ 20,25 e sem foto (nunca reaproveitam a foto da laranja)", () => {
    const novos = site.catalog[1]?.products ?? [];
    expect(novos.map((p) => p.name)).toEqual(["Goiaba", "Caju"]);
    for (const product of novos) {
      expect(product.sizes).toEqual([{ size: "1 litro", price: 20.25 }]);
      expect(product.images).toEqual([]);
    }
  });

  it("a laranja usa as fotos de 300 ml e 1 L com imageScale 0,7 e 1", () => {
    const images = site.catalog[0]?.products[0]?.images ?? [];
    expect(images.map((i) => [i.src, i.imageScale])).toEqual([
      ["/images/garrafa-300ml.webp", 0.7],
      ["/images/garrafa-1l.webp", 1],
    ]);
  });

  it("formata preços em reais", () => {
    expect(money(8.75)).toBe("R$ 8,75");
    expect(money(67.5)).toBe("R$ 67,50");
  });

  it("showPrices = true mostra preços e o rótulo de delivery", () => {
    site.showPrices = true;
    const markup = renderToStaticMarkup(<ProductList />).replace(/\u00a0/g, " ");
    expect(markup).toContain("Preços de delivery (iFood e 99)");
    for (const price of ["R$ 8,75", "R$ 20,25", "R$ 35,10", "R$ 55,35", "R$ 67,50"]) {
      expect(markup).toContain(price);
    }
  });

  it("showPrices = false não mostra nenhum preço", () => {
    site.showPrices = false;
    const markup = renderToStaticMarkup(<ProductList />);
    expect(markup).not.toContain("R$");
    expect(markup).not.toContain("Preços de delivery");
    expect(markup).toContain("300 ml");
  });

  it("não tem carrinho nem checkout", () => {
    const markup = renderToStaticMarkup(<ProductList />);
    expect(markup).not.toMatch(/carrinho|checkout|comprar agora/i);
  });

  it("cards têm CTAs iFood, 99 e WhatsApp; links externos com target e rel corretos", () => {
    const root = dom(renderToStaticMarkup(<ProductList />));
    const text = root.textContent ?? "";
    expect(text).toContain("Pedir pelo iFood");
    expect(text).toContain("Pedir pelo 99");
    expect(text).toContain("Falar no WhatsApp");
    const links = root.querySelectorAll('a[href^="http"]');
    expect(links.length).toBe(site.catalog.flatMap((c) => c.products).length * 3);
    for (const link of links) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });

  it("some o CTA do canal quando o link está vazio", () => {
    site.channels.ifood = "";
    const text = dom(renderToStaticMarkup(<ProductList />)).textContent ?? "";
    expect(text).not.toContain("Pedir pelo iFood");
    expect(text).toContain("Pedir pelo 99");
    site.channels.noveNove = "";
    const text2 = dom(renderToStaticMarkup(<ProductList />)).textContent ?? "";
    expect(text2).not.toContain("Pedir pelo 99");
    expect(text2).toContain("Falar no WhatsApp");
  });

  it("versão compacta (home) não mostra botões de pedido", () => {
    const text = dom(renderToStaticMarkup(<ProductList compact />)).textContent ?? "";
    expect(text).not.toContain("Pedir pelo");
    expect(text).not.toContain("Falar no WhatsApp");
  });
});

describe("Avaliações", () => {
  it("só o Google está preenchido por padrão (4,4 · 35)", () => {
    expect(getRatings().map((r) => r.id)).toEqual(["google"]);
    const google = getRating("google");
    expect(google && ratingText(google)).toBe("4,4 · 35 avaliações no Google");
    expect(google && ratingAriaLabel(google)).toBe("Nota 4,4 de 5, com 35 avaliações no Google");
  });

  it("não mostra plataforma sem nota ou sem quantidade", () => {
    site.ratings.ifood = { rating: 4.8, count: "", url: "https://exemplo.com/ifood" };
    site.ratings.ninetynine = { rating: "", count: 10, url: "https://exemplo.com/99" };
    expect(getRating("ifood")).toBeUndefined();
    expect(getRating("ninetynine")).toBeUndefined();
    expect(getRatings().map((r) => r.id)).toEqual(["google"]);
  });

  it("mostra iFood e 99 quando nota e quantidade estão preenchidas", () => {
    site.ratings.ifood = { rating: 4.8, count: 120, url: "https://exemplo.com/ifood" };
    site.ratings.ninetynine = { rating: 4.5, count: 1, url: "https://exemplo.com/99" };
    expect(getRatings().map((r) => r.id)).toEqual(["google", "ifood", "ninetynine"]);
    const noveNove = getRating("ninetynine");
    expect(noveNove && ratingText(noveNove)).toBe("4,5 · 1 avaliação no 99");
  });

  it("estrelas são decorativas e o aria-label traz a nota por extenso", () => {
    const google = getRating("google");
    expect(google).toBeDefined();
    if (!google) return;
    const root = dom(renderToStaticMarkup(<RatingBadge entry={google} />));
    const img = root.querySelector('[role="img"]');
    expect(img?.getAttribute("aria-label")).toBe("Nota 4,4 de 5, com 35 avaliações no Google");
    expect(root.querySelector(".stars")?.getAttribute("aria-hidden")).toBe("true");
    const link = root.querySelector("a");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link?.getAttribute("href")).toBe(site.maps.searchUrl);
  });

  it("o JSON-LD não tem aggregateRating nem depoimentos", () => {
    const data = localBusinessJsonLd();
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data).not.toHaveProperty("review");
  });
});

describe("Localização", () => {
  const expectedAddress = "R. 233, 579 - Leste Universitário, Goiânia - GO, 74605-120, Brasil";

  it("guarda o endereço completo e a cidade", () => {
    expect(site.addressLine).toBe(expectedAddress);
    expect(site.city).toBe("Goiânia");
    expect(site.address).toMatchObject({
      street: "R. 233, 579",
      district: "Leste Universitário",
      city: "Goiânia",
      state: "GO",
      postalCode: "74605-120",
    });
  });

  it("monta os links do Google Maps sem chave de API", () => {
    const q = encodeURIComponent(expectedAddress);
    expect(site.maps.embedUrl).toBe(`https://www.google.com/maps?q=${q}&output=embed`);
    expect(site.maps.searchUrl).toBe(`https://www.google.com/maps/search/?api=1&query=${q}`);
    expect(site.ratings.google.url).toBe(site.maps.searchUrl);
  });

  it("JSON-LD traz o endereço postal completo", () => {
    expect(localBusinessJsonLd()["address"]).toEqual({
      "@type": "PostalAddress",
      streetAddress: "R. 233, 579",
      addressLocality: "Goiânia",
      addressRegion: "GO",
      postalCode: "74605-120",
      addressCountry: "BR",
    });
  });

  async function renderPage(path: string) {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: [path] }),
    });
    await router.load();
    render(<RouterProvider router={router} />);
    return router;
  }

  it("/contato mostra endereço, mapa embutido e botão Como chegar", async () => {
    await renderPage("/contato");
    const frame = await screen.findByTitle(site.maps.title);
    expect(frame.tagName).toBe("IFRAME");
    expect(frame.getAttribute("src")).toBe(site.maps.embedUrl);
    expect(frame.getAttribute("loading")).toBe("lazy");
    const directions = screen.getByRole("link", { name: /Como chegar/ });
    expect(directions.getAttribute("href")).toBe(site.maps.searchUrl);
    expect(directions.getAttribute("target")).toBe("_blank");
    expect(directions.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.getAllByText(expectedAddress).length).toBeGreaterThan(0);
    // nota completa em /contato + versão compacta no rodapé
    expect(screen.getAllByRole("img", { name: /Nota 4,4 de 5/ })).toHaveLength(2);
  });

  it("/onde-comprar e o rodapé mostram o endereço", async () => {
    await renderPage("/onde-comprar");
    await screen.findByRole("heading", { name: site.pages["onde-comprar"].title });
    expect(screen.getAllByText(expectedAddress).length).toBeGreaterThanOrEqual(2);
  });
});
