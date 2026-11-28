import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { BrandLogo } from "@/components/brand-logo";
import { IllustrationSlot } from "@/components/illustration-slot";
import { JuiceGrid } from "@/components/juice-grid";
import { PhotoBand } from "@/components/photo-band";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site-config";
import { routeTree } from "@/routeTree.gen";

const original = {
  showPrices: site.showPrices,
  ifood: site.channels.ifood,
  noveNove: site.channels.noveNove,
};

afterEach(() => {
  cleanup();
  site.showPrices = original.showPrices;
  site.channels.ifood = original.ifood;
  site.channels.noveNove = original.noveNove;
});

const money = (value: number) => formatPrice(value).replace(/\s/g, " ");

function dom(markup: string): HTMLElement {
  const el = document.createElement("div");
  el.innerHTML = markup;
  return el;
}

describe("Catálogo (grid de sucos)", () => {
  it("tem uma célula por item, com os mesmos tamanhos e preços de delivery", () => {
    expect(site.products.map((p) => [p.id, p.size, p.price])).toEqual([
      ["laranja-300ml", "300 ml", 6.5],
      ["laranja-1l", "1 litro", 16],
      ["laranja-2l", "2 litros", 27],
      ["laranja-3-2l", "3,2 litros", 41],
      ["laranja-5l", "5 litros", 58.5],
      ["goiaba-1l", "1 litro", 16],
      ["caju-1l", "1 litro", 16],
    ]);
  });

  it("agrupa em duas categorias, com as descrições da fonte (99Food)", () => {
    expect(site.categories.map((c) => c.id)).toEqual(["suco-de-laranja", "novos-sabores"]);
    expect(site.categories[0]?.description).toBe(
      "Suco 100% natural, sem conservantes, água ou açúcar adicionados",
    );
    expect(site.categories[1]?.description).toBe(
      "Feito com polpa de frutas, não fermentado, não alcoólico, sem glúten",
    );
    const known = new Set(site.categories.map((c) => c.id));
    for (const product of site.products) expect(known.has(product.category)).toBe(true);
  });

  it("cada item tem foto própria (sem reaproveitar a de outro sabor) e imageScale", () => {
    const sources = site.products.map((p) => p.image?.src);
    expect(new Set(sources).size).toBe(site.products.length);
    for (const product of site.products) {
      expect(product.image?.alt).toBeTruthy();
      expect(product.imageScale).toBeGreaterThan(0);
      expect(product.imageScale).toBeLessThanOrEqual(1);
    }
    const scale = (id: string) => site.products.find((p) => p.id === id)?.imageScale ?? 0;
    expect(scale("laranja-5l")).toBeGreaterThan(scale("laranja-1l"));
    expect(scale("laranja-1l")).toBeGreaterThan(scale("laranja-300ml"));
  });

  it("formata preços em reais", () => {
    expect(money(6.5)).toBe("R$ 6,50");
    expect(money(58.5)).toBe("R$ 58,50");
  });

  it("showPrices = true mostra preços, rótulo de delivery e nota de atacado", () => {
    site.showPrices = true;
    const markup = renderToStaticMarkup(<JuiceGrid mode="catalog" />).replace(/\u00a0/g, " ");
    expect(markup).toContain("Preços de delivery (iFood e 99)");
    for (const price of ["R$ 6,50", "R$ 16,00", "R$ 27,00", "R$ 41,00", "R$ 58,50"]) {
      expect(markup).toContain(price);
    }
    expect(markup).toContain("Tabela de atacado para restaurantes sob consulta");
  });

  it("showPrices = false não mostra nenhum preço", () => {
    site.showPrices = false;
    const markup = renderToStaticMarkup(<JuiceGrid mode="catalog" />);
    expect(markup).not.toContain("R$");
    expect(markup).not.toContain("Preços de delivery");
    expect(markup).toContain("300 ml");
  });

  it("cada célula tem id (âncora) e imagem com width/height, lazy, alt e escala", () => {
    const root = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    for (const product of site.products) {
      const cell = root.querySelector(`#${product.id}`);
      expect(cell).not.toBeNull();
      const img = cell?.querySelector("img");
      expect(img?.getAttribute("loading")).toBe("lazy");
      expect(img?.getAttribute("alt")).toBe(product.image?.alt);
      expect(img?.getAttribute("width")).toBe(String(product.image?.width));
      expect(img?.getAttribute("height")).toBe(String(product.image?.height));
      expect(img?.getAttribute("style")).toContain(`--scale:${product.imageScale}`);
    }
  });

  it("item sem foto mantém o card (pastel) e a área de imagem, sem <img>", () => {
    const item = site.products.find((p) => p.id === "caju-1l");
    if (!item) throw new Error("caju ausente");
    const saved = item.image;
    item.image = null;
    try {
      const cell = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />)).querySelector(
        "#caju-1l",
      );
      expect(cell?.querySelector("img")).toBeNull();
      expect(cell?.querySelector(".juice-media .juice-stage")).not.toBeNull();
    } finally {
      item.image = saved;
    }
  });

  it("não tem carrinho nem checkout", () => {
    const markup = renderToStaticMarkup(<JuiceGrid mode="catalog" />);
    expect(markup).not.toMatch(/carrinho|checkout|comprar agora/i);
  });

  it("cada card tem só os links compactos iFood e 99; WhatsApp aparece uma vez por grupo", () => {
    const root = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    for (const product of site.products) {
      const cell = root.querySelector(`#${product.id}`);
      const links = Array.from(cell?.querySelectorAll("a") ?? []);
      expect(links.map((a) => a.textContent)).toEqual(["iFood", "99"]);
      expect(links[0]?.getAttribute("aria-label")).toContain("Pedir pelo iFood");
      expect(links[1]?.getAttribute("aria-label")).toContain("Pedir pelo 99");
      expect(cell?.textContent).not.toContain("WhatsApp");
    }
    const whatsapp = Array.from(root.querySelectorAll("a")).filter((a) =>
      a.textContent?.includes("Falar no WhatsApp"),
    );
    expect(whatsapp).toHaveLength(site.categories.length);
    const external = root.querySelectorAll('a[href^="http"]');
    expect(external.length).toBe(site.products.length * 2 + site.categories.length);
    for (const link of external) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });

  it("some o link do canal quando está vazio (e o card fica sem ações)", () => {
    site.channels.ifood = "";
    const first = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    expect(Array.from(first.querySelectorAll("#laranja-1l a")).map((a) => a.textContent)).toEqual([
      "99",
    ]);
    site.channels.noveNove = "";
    const second = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    expect(second.querySelectorAll("#laranja-1l a")).toHaveLength(0);
    expect(second.querySelectorAll(".juice-actions")).toHaveLength(0);
    expect(second.textContent).toContain("Falar no WhatsApp");
  });
});

describe("Ilustrações sketch e faixas de foto", () => {
  const filled = [
    "hero",
    "process",
    "catalogLeft",
    "catalogRight",
    "groupLaranja",
    "groupNovos",
  ] as const;
  const empty = ["reviews"] as const;

  it("as 6 ilustrações sketch estão ligadas e são decorativas (alt vazio)", () => {
    for (const key of filled) {
      expect(site.illustrations[key].src).toMatch(/\.svg/);
      expect(site.illustrations[key].alt).toBe("");
    }
  });

  it("slot decorativo: imagem com alt vazio e aria-hidden", () => {
    for (const key of filled) {
      const root = dom(renderToStaticMarkup(<IllustrationSlot name={key} />));
      expect(root.querySelector("img")?.getAttribute("alt")).toBe("");
      expect(root.querySelector(".illustration")?.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("slot sem src não renderiza nada (nunca uma forma abstrata)", () => {
    for (const key of empty) {
      expect(site.illustrations[key].src).toBe("");
      expect(renderToStaticMarkup(<IllustrationSlot name={key} />)).toBe("");
    }
    const saved = { ...site.illustrations.process };
    site.illustrations.process = { src: "", alt: "" };
    try {
      expect(renderToStaticMarkup(<IllustrationSlot name="process" />)).toBe("");
    } finally {
      site.illustrations.process = saved;
    }
  });

  it("slot preenchido com arquivo do usuário mostra a imagem no lugar", () => {
    const saved = { ...site.illustrations.reviews };
    site.illustrations.reviews = { src: "/images/illustrations/meu.svg", alt: "Mesa" };
    try {
      const root = dom(renderToStaticMarkup(<IllustrationSlot name="reviews" />));
      expect(root.querySelector("img")?.getAttribute("src")).toBe("/images/illustrations/meu.svg");
      expect(root.querySelector("img")?.getAttribute("alt")).toBe("Mesa");
      expect(root.querySelector(".illustration")?.hasAttribute("aria-hidden")).toBe(false);
    } finally {
      site.illustrations.reviews = saved;
    }
  });

  it("os SVGs sketch são pequenos (< 9 KB)", async () => {
    const { readFileSync } = await import("node:fs");
    for (const name of [
      "hero",
      "process",
      "catalog-left",
      "catalog-right",
      "group-laranja",
      "group-novos",
    ]) {
      const size = readFileSync(`src/assets/illustrations/${name}.svg`).byteLength;
      expect(size).toBeLessThan(9 * 1024);
    }
  });

  it("faixa de foto: overlay leve só do lado do texto, sem painel; conteúdo no lado escolhido", () => {
    const render = (side: "left" | "right") =>
      dom(
        renderToStaticMarkup(
          <PhotoBand name="breakfast" side={side}>
            <h2 className="photo-band-title">Título</h2>
          </PhotoBand>,
        ),
      );
    const left = render("left");
    expect(left.querySelector(".photo-band-panel")).toBeNull();
    expect(left.querySelector(".photo-band-overlay-left")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(left.querySelector(".photo-band-content-left .photo-band-title")?.textContent).toBe(
      "Título",
    );
    const right = render("right");
    expect(right.querySelector(".photo-band-overlay-right")).not.toBeNull();
    expect(right.querySelector(".photo-band-content-right")).not.toBeNull();
  });

  it("faixa do pomar: srcset, tamanho, lazy, alt e foco configurável", () => {
    const root = dom(
      renderToStaticMarkup(
        <PhotoBand name="orchard" side="right">
          <h2>Título</h2>
        </PhotoBand>,
      ),
    );
    const img = root.querySelector("img");
    expect(img?.getAttribute("srcset")).toContain("1600w");
    expect(img?.getAttribute("srcset")).toContain("2048w");
    expect(img?.getAttribute("sizes")).toBe("100vw");
    expect(img?.getAttribute("loading")).toBe("lazy");
    expect(img?.getAttribute("alt")).toBe("Vista aérea de pomar de laranjeiras ao entardecer");
    expect(img?.getAttribute("width")).toBe("2048");
    const style = root.querySelector(".photo-band")?.getAttribute("style") ?? "";
    expect(style).toContain(site.bands.orchard.focus.desktop);
    expect(style).toContain(site.bands.orchard.focus.mobile);
  });

  it("a logo usa o arquivo original, sem recorte nem largura fixa (dimensiona pela altura)", () => {
    const root = dom(renderToStaticMarkup(<BrandLogo />));
    const img = root.querySelector("img.brand-logo");
    expect(img?.getAttribute("src")).toBe(site.logo);
    expect(site.logo).toMatch(/logo-prados/);
    expect(img?.getAttribute("alt")).toBe("Prados Sucos Naturais");
    expect(img?.getAttribute("width")).toBe("1780");
    expect(img?.getAttribute("height")).toBe("699");
    expect(img?.getAttribute("style")).toBeNull();
    expect(root.querySelector(".brand-mark")).toBeNull();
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
}

describe("Páginas", () => {
  it("/produtos mostra os 7 sucos, cada um na sua célula", async () => {
    await renderPage("/produtos");
    await screen.findByRole("heading", {
      level: 1,
      name: `${site.catalogHeader.titleA} ${site.catalogHeader.titleB}`,
    });
    for (const product of site.products) {
      expect(document.getElementById(product.id)).not.toBeNull();
    }
  });

  it("home: landing na ordem combinada, com o mesmo grid levando a /produtos#slug", async () => {
    await renderPage("/");
    await screen.findByRole("heading", { level: 1, name: /Do pomar/ });
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    // faixa do pomar (título serifado) e faixa final do café da manhã
    const positions = [
      headings.indexOf(`${site.catalogHeader.titleA} ${site.catalogHeader.titleB}`),
      headings.indexOf(site.home.process.title),
      headings.indexOf(site.home.band.title),
      headings.indexOf(site.pages.avaliacoes.title),
      headings.lastIndexOf(site.home.finalCta.title),
    ];
    expect(positions.every((i) => i >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(new Set(positions).size).toBe(positions.length);

    for (const product of site.products) {
      expect(document.querySelector(`a[href="/produtos#${product.id}"]`)).not.toBeNull();
    }
    expect(screen.getByRole("link", { name: /Ver catálogo completo/ }).getAttribute("href")).toBe(
      "/produtos",
    );
    expect(document.getElementById(site.home.process.id)).not.toBeNull();
    expect(document.querySelectorAll(".photo-band").length).toBe(2);
    expect(screen.queryByRole("tablist")).toBeNull();
    const grid = document.querySelector(".juice");
    expect(grid?.querySelector(".juice-chip")).toBeNull();
    expect(grid?.textContent).not.toContain("Falar no WhatsApp");
    const groups = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(groups).toContain("Suco de laranja");
    expect(groups).toContain("Novos sabores");
    // hero + 2 cantos do cabeçalho + 2 grupos + como fazemos (sem ilustração em avaliações)
    expect(document.querySelectorAll(".illustration").length).toBe(6);
    expect(document.querySelector(".illustration-blob")).toBeNull();
    expect(document.querySelector(".juice-fill")).toBeNull();
    // a seção de restaurantes (nova, com foco em conversão) existe na home; a antiga com foto não
    expect(document.querySelector(".restaurants-visual")).toBeNull();
    expect(document.getElementById("restaurants-title")).not.toBeNull();
  });
});

describe("Abas e distribuição do grid", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  const tabs = () => screen.getAllByRole("tab");

  it("/produtos: abas Suco de laranja e Novos sabores, com a descrição dentro de cada uma", () => {
    render(<JuiceGrid mode="catalog" />);
    expect(tabs().map((t) => t.textContent)).toEqual(["Suco de laranja", "Novos sabores"]);
    expect(tabs()[0]?.getAttribute("aria-selected")).toBe("true");
    const panels = screen.getAllByRole("tabpanel", { hidden: true });
    expect(panels).toHaveLength(2);
    expect(panels[0]?.hasAttribute("hidden")).toBe(false);
    expect(panels[1]?.hasAttribute("hidden")).toBe(true);
    expect(panels[0]?.textContent).toContain(site.categories[0]?.description);
    expect(panels[1]?.textContent).toContain(site.categories[1]?.description);
    expect(panels[0]?.querySelectorAll(".juice-cell:not(.juice-fill)")).toHaveLength(5);
    expect(panels[1]?.querySelectorAll(".juice-cell:not(.juice-fill)")).toHaveLength(2);
  });

  it("clicar na aba abre o painel e atualiza o hash", () => {
    render(<JuiceGrid mode="catalog" />);
    fireEvent.click(tabs()[1] as HTMLElement);
    expect(tabs()[1]?.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toContain("Suco de goiaba");
    expect(window.location.hash).toBe("#novos-sabores");
  });

  it("navegação por teclado: setas, Home e End (com foco e tabindex móvel)", () => {
    render(<JuiceGrid mode="catalog" />);
    const [first, second] = tabs() as [HTMLElement, HTMLElement];
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(second.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(second);
    expect(second.getAttribute("tabindex")).toBe("0");
    expect(first.getAttribute("tabindex")).toBe("-1");
    fireEvent.keyDown(second, { key: "ArrowRight" });
    expect(first.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(first, { key: "End" });
    expect(second.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(second, { key: "Home" });
    expect(first.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    expect(second.getAttribute("aria-selected")).toBe("true");
  });

  it("#novos-sabores abre a aba direto", () => {
    window.history.replaceState(null, "", "#novos-sabores");
    render(<JuiceGrid mode="catalog" />);
    expect(tabs()[1]?.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toContain("Suco de caju");
  });

  it("#goiaba-1l (célula) abre a aba do produto", () => {
    window.history.replaceState(null, "", "#goiaba-1l");
    render(<JuiceGrid mode="catalog" />);
    expect(tabs()[1]?.getAttribute("aria-selected")).toBe("true");
  });

  it("linhas incompletas não usam células de preenchimento (centralizadas por CSS)", () => {
    const root = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    const [orange, novos] = Array.from(root.querySelectorAll(".juice-group"));
    expect(orange?.querySelectorAll(".juice-cell")).toHaveLength(5);
    expect(novos?.querySelectorAll(".juice-cell")).toHaveLength(2);
    expect(root.querySelector(".juice-fill")).toBeNull();
    expect(root.querySelector(".illustration-blob")).toBeNull();
  });

  it("cada suco recebe o acento da sua fruta", () => {
    const fruit = (id: string) => site.products.find((p) => p.id === id)?.fruit;
    expect(fruit("laranja-1l")).toBe("laranja");
    expect(fruit("caju-1l")).toBe("caju");
    expect(fruit("goiaba-1l")).toBe("goiaba");
    const root = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    expect(root.querySelector("#caju-1l")?.getAttribute("data-fruit")).toBe("caju");
    expect(root.querySelector("#goiaba-1l")?.getAttribute("data-fruit")).toBe("goiaba");
  });
});

describe("Cabeçalho e cards do catálogo", () => {
  it("cabeçalho: etiqueta, título em duas partes e subtítulo neutro", async () => {
    await renderPage("/produtos");
    const h1 = await screen.findByRole("heading", { level: 1 });
    expect(h1.textContent).toBe("Feito de fruta. Feito pra você.");
    expect(h1.querySelector(".title-b")?.textContent).toBe("Feito pra você.");
    expect(h1.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(document.querySelector(".catalog-head .eyebrow")?.textContent).toBe("NOSSO CATÁLOGO");
    expect(document.querySelector(".catalog-subtitle")?.textContent).toBe(
      "Sucos naturais em vários tamanhos, para a sua mesa, o seu balcão e o seu restaurante.",
    );
  });

  it("cada card: imagem 4/5 (media), nome → volume → preço, sem etiquetas extras", () => {
    const root = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    const cell = root.querySelector("#laranja-1l");
    expect(cell?.querySelector(".juice-media .juice-stage img")).not.toBeNull();
    const info = cell?.querySelector(".juice-info");
    const parts = Array.from(info?.children ?? []).map((el) => el.className);
    expect(parts).toEqual(["juice-name", "juice-price"]);
    expect(info?.querySelector(".juice-name .juice-size")?.textContent).toBe("1 litro");
    expect(cell?.textContent).not.toMatch(/mais vendido|bestseller|100% fruta/i);
  });

  it("não há divisórias: o grid usa cards soltos (sem clip de linhas)", () => {
    const html = renderToStaticMarkup(<JuiceGrid mode="catalog" />);
    expect(html).not.toContain("juice-clip");
  });

  it("cada grupo tem ilustração própria ao lado do título", () => {
    const root = dom(renderToStaticMarkup(<JuiceGrid mode="catalog" />));
    const heads = Array.from(root.querySelectorAll(".group-head"));
    expect(heads[0]?.querySelector(".illustration-groupLaranja")).not.toBeNull();
    expect(heads[1]?.querySelector(".illustration-groupNovos")).not.toBeNull();
  });
});
