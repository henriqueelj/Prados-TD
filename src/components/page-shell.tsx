import type { ReactNode } from "react";
import { PradosHeader, WhatsAppButton } from "@/components/prados-header";
import { SiteFooter } from "@/components/site-footer";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Ir para o conteúdo
      </a>
      <PradosHeader />
      <main id="conteudo" className="page-main">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  );
}
