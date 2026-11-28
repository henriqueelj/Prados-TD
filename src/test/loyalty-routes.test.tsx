import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { generatePurchaseCode } from "@/lib/loyalty/codes";
import { balanceOf, emptyState, loadExample } from "@/lib/loyalty/ledger";
import { parseState, STORAGE_KEY } from "@/lib/loyalty/storage";
import { resetSharedStore } from "@/lib/loyalty/store";
import { site } from "@/lib/site-config";
import { routeTree } from "@/routeTree.gen";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  resetSharedStore();
});
afterEach(cleanup);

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

const saved = () => parseState(localStorage.getItem(STORAGE_KEY));

describe("/fidelidade", () => {
  it("renderiza o cartão vazio, o selo de demonstração e os 3 passos", async () => {
    await renderPage("/fidelidade");
    await screen.findByRole("heading", { level: 1, name: site.loyalty.copy.title });
    expect(screen.getByText(site.loyalty.copy.demoBadge)).toBeInTheDocument();
    for (const step of site.loyalty.copy.steps) {
      expect(screen.getByRole("heading", { level: 3, name: step.title })).toBeInTheDocument();
    }
    expect(screen.getByText(/Cartão vazio/)).toBeInTheDocument();
    // todos os brindes desabilitados com o que falta
    expect(screen.getAllByRole("button", { name: /faltam/i }).length).toBe(site.products.length);
  });

  it("?c=CÓDIGO soma os pontos uma única vez", async () => {
    const code = generatePurchaseCode(50);
    await renderPage(`/fidelidade?c=${code}`);
    await screen.findByText(/50 pontos adicionados/);
    expect(balanceOf(saved())).toBe(50);
    cleanup();

    // abrir de novo com o mesmo código não soma outra vez
    resetSharedStore();
    await renderPage(`/fidelidade?c=${code}`);
    await screen.findByText(/já foi usado/);
    expect(balanceOf(saved())).toBe(50);
    expect(saved().entries).toHaveLength(1);
  });

  it("código inválido mostra erro e não altera o saldo", async () => {
    await renderPage("/fidelidade");
    const input = await screen.findByLabelText("Código do talão");
    fireEvent.change(input, { target: { value: "PRD-AAAA-AAAA" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar pontos" }));
    await screen.findByText(/Código inválido/);
    expect(saved().entries).toHaveLength(0);
  });

  it("resgate debita o saldo e mostra o voucher", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loadExample(emptyState())));
    await renderPage("/fidelidade");
    const button = await screen.findByRole("button", { name: "Resgatar Suco de laranja 1 litro" });
    fireEvent.click(button);
    await screen.findByRole("heading", { level: 2, name: "Seu voucher" });
    expect(screen.getAllByText(/^VCH-/).length).toBeGreaterThan(0);
    expect(balanceOf(saved())).toBe(540 - 160);
  });
});

describe("/fidelidade/balcao", () => {
  it("exige o PIN antes de mostrar o atendimento", async () => {
    await renderPage("/fidelidade/balcao");
    const pin = await screen.findByLabelText("PIN do balcão");
    expect(screen.queryByRole("heading", { name: "Nova venda" })).toBeNull();

    fireEvent.change(pin, { target: { value: "0000" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await screen.findByText("PIN incorreto.");
    expect(screen.queryByRole("heading", { name: "Nova venda" })).toBeNull();

    fireEvent.change(pin, { target: { value: site.loyalty.pin } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await screen.findByRole("heading", { level: 2, name: "Nova venda" });
    expect(screen.getByRole("heading", { level: 2, name: "Validar voucher" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Painel de demonstração" }),
    ).toBeInTheDocument();
  });

  it("gera o código da venda com os pontos do total", async () => {
    sessionStorage.setItem("prados:loyalty:counter", "1");
    await renderPage("/fidelidade/balcao");
    await screen.findByRole("heading", { level: 2, name: "Nova venda" });
    const more5l = screen.getByRole("button", {
      name: "Aumentar quantidade de Suco de laranja 5 litros",
    });
    fireEvent.click(more5l);
    fireEvent.click(more5l);
    fireEvent.click(
      screen.getByRole("button", { name: "Aumentar quantidade de Suco de laranja 300 ml" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Gerar código" }));
    // 2 × R$ 58,50 + R$ 6,50 = R$ 123,50 → 123 pontos
    await screen.findByText("PONTOS GANHOS");
    expect(screen.getByText("123")).toBeInTheDocument();
    expect(document.querySelector(".ticket-code")?.textContent).toMatch(/^PRD-/);
  });
});

describe("home e menu", () => {
  it("a home tem a faixa de fidelidade e o menu aponta para /fidelidade", async () => {
    await renderPage("/");
    await screen.findByRole("heading", { level: 1, name: /Do pomar/ });
    expect(
      screen.getByRole("heading", { level: 2, name: site.loyalty.copy.strip.title }),
    ).toBeInTheDocument();
    expect(document.querySelector('a[href="/fidelidade"]')).not.toBeNull();
    expect(site.navigation.map((item) => item.label)).toContain("Fidelidade");
  });
});
