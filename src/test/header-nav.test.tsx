import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";
import { routeTree } from "@/routeTree.gen";

afterEach(cleanup);

async function renderPage(path: string) {
  const router = createRouter({
    routeTree,
    context: { queryClient: new QueryClient() },
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
}

const siteHeader = () => document.querySelector<HTMLElement>(".site-header")!;
const mainNav = () => screen.getByRole("navigation", { name: "Menu principal" });

describe('Menu: item "Página principal"', () => {
  it("fica no meio da lista (dois itens de cada lado) e leva à home", () => {
    expect(site.navigation.map((i) => i.label)).toEqual([
      "Produtos",
      "Avaliações",
      "Página principal",
      "Contato",
      "Fidelidade",
    ]);
    expect(site.navigation[2]).toEqual({ label: "Página principal", to: "/" });
  });

  it("aparece no centro do header (com destaque), no rodapé, e o header não tem mais o CTA", async () => {
    await renderPage("/produtos");
    await screen.findByRole("heading", { level: 1 });
    const links = within(mainNav()).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual([
      "Produtos",
      "Avaliações",
      "Página principal",
      "Contato",
      "Fidelidade",
    ]);
    expect(links[2]).toHaveAttribute("href", "/");
    expect(links[2]).toHaveClass("nav-link-home");
    expect(links.filter((l) => l.classList.contains("nav-link-home"))).toHaveLength(1);
    // estrutura de centralização: grupo (2 itens) | pílula | grupo (2 itens)
    const children = [...mainNav().children];
    expect(children).toHaveLength(3);
    expect(children[0]).toHaveClass("nav-group");
    expect(children[0]!.querySelectorAll("a")).toHaveLength(2);
    expect(children[1]).toBe(links[2]);
    expect(children[2]).toHaveClass("nav-group");
    expect(children[2]!.querySelectorAll("a")).toHaveLength(2);
    const footer = screen.getByRole("navigation", { name: "Rodapé" });
    expect(within(footer).getByRole("link", { name: "Página principal" })).toHaveClass(
      "footer-home",
    );
    // o CTA "Solicitar degustação" saiu do header
    expect(within(siteHeader()).queryByRole("link", { name: /degustação/i })).toBeNull();
  });

  it('só fica ativo (aria-current) quando a rota é exatamente "/"', async () => {
    await renderPage("/");
    await screen.findByRole("heading", { level: 1, name: /Do pomar/ });
    expect(within(mainNav()).getByRole("link", { name: "Página principal" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    cleanup();

    for (const path of ["/produtos", "/contato", "/fidelidade"]) {
      await renderPage(path);
      await screen.findByRole("heading", { level: 1 });
      expect(within(mainNav()).getByRole("link", { name: "Página principal" })).not.toHaveAttribute(
        "aria-current",
      );
      cleanup();
    }
  });

  it("o menu mobile (Sheet) também não tem o CTA", async () => {
    await renderPage("/");
    await screen.findByRole("heading", { level: 1, name: /Do pomar/ });
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(site.navigation.map((i) => i.label));
    expect(within(dialog).queryByText(/Solicitar degustação/)).toBeNull();
    expect(within(siteHeader()).queryByText(/Solicitar degustação/)).toBeNull();
  });
});

describe("Faixa do pomar", () => {
  it('o botão é "Solicitar degustação" com o link do WhatsApp em nova aba', async () => {
    await renderPage("/");
    const title = await screen.findByRole("heading", { level: 2, name: site.home.band.title });
    const band = title.closest("section")!;
    const cta = within(band).getByRole("link", { name: "Solicitar degustação" });
    expect(cta).toHaveAttribute("href", whatsappLink(site.messages.tasting));
    expect(cta).toHaveAttribute("target", "_blank");
    expect(cta).toHaveAttribute("rel", "noopener noreferrer");
    expect(within(band).queryByText("Saiba mais")).toBeNull();
    // título e texto de apoio continuam os mesmos
    expect(within(band).getByText(site.home.band.text)).toBeInTheDocument();
  });
});
