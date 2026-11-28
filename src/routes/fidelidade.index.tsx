import { createFileRoute } from "@tanstack/react-router";
import { LoyaltyPage } from "@/components/loyalty/loyalty-page";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";

export const Route = createFileRoute("/fidelidade/")({
  validateSearch: (search: Record<string, unknown>): { c?: string | undefined } => ({
    c: typeof search["c"] === "string" && search["c"] ? search["c"].slice(0, 40) : undefined,
  }),
  head: () =>
    pageHead({
      title: "Fidelidade",
      description: site.loyalty.copy.subtitle,
      path: "/fidelidade",
    }),
  component: Fidelidade,
});

function Fidelidade() {
  const { c } = Route.useSearch();
  return <LoyaltyPage code={c} />;
}
