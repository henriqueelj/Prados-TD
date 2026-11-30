/** Endereço absoluto de uma rota (usa a origem atual do navegador). */
export function absoluteLink(path: string): string {
  return typeof window === "undefined"
    ? path
    : `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;
}
