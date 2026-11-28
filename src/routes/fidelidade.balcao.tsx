import { createFileRoute } from "@tanstack/react-router";
import { CounterPage } from "@/components/loyalty/counter-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/fidelidade/balcao")({
  validateSearch: (search: Record<string, unknown>): { v?: string | undefined } => ({
    v: typeof search["v"] === "string" && search["v"] ? search["v"].slice(0, 40) : undefined,
  }),
  head: () =>
    pageHead({
      title: "Balcão (demonstração)",
      description: "Simulação do atendimento do programa de fidelidade.",
      path: "/fidelidade/balcao",
      noindex: true,
    }),
  component: Balcao,
});

function Balcao() {
  const { v } = Route.useSearch();
  return <CounterPage voucher={v} />;
}
