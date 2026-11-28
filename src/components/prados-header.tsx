import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";
import { BrandLogo } from "@/components/brand-logo";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

type NavItem = (typeof site.navigation)[number];

const homeIndex = site.navigation.findIndex((item) => item.to === "/");
const home: NavItem | undefined = site.navigation[homeIndex];
const before = homeIndex < 0 ? [...site.navigation] : site.navigation.slice(0, homeIndex);
const after = homeIndex < 0 ? [] : site.navigation.slice(homeIndex + 1);

function renderNavLink(item: NavItem) {
  return (
    <Link
      key={item.to}
      to={item.to}
      className={item.to === "/" ? "nav-link nav-link-home" : "nav-link"}
      activeProps={{ "aria-current": "page" }}
      {...(item.to === "/" ? { activeOptions: { exact: true } } : {})}
    >
      {item.label}
    </Link>
  );
}

export function PradosHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" aria-label="Prados — início" className="min-w-0">
          <BrandLogo />
        </Link>
        <nav className="desktop-nav" aria-label="Menu principal">
          {/* "Página principal" no centro: grupos de mesmo peso dos dois lados (grid 1fr auto 1fr) */}
          <div className="nav-group">{before.map(renderNavLink)}</div>
          {home && renderNavLink(home)}
          <div className="nav-group">{after.map(renderNavLink)}</div>
        </nav>
        <div className="header-actions">
          <Sheet>
            <SheetTrigger asChild>
              <Button className="mobile-menu" variant="ghost" size="icon" aria-label="Abrir menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetTitle>
                <BrandLogo />
              </SheetTitle>
              <SheetDescription className="sr-only">Menu de navegação da Prados</SheetDescription>
              <nav className="mt-12 flex flex-col gap-7" aria-label="Menu móvel">
                {site.navigation.map((item) => (
                  <SheetClose key={item.to} asChild>
                    <Link
                      to={item.to}
                      className={
                        item.to === "/" ? "mobile-nav-link mobile-nav-link-home" : "mobile-nav-link"
                      }
                      activeProps={{ "aria-current": "page" }}
                      {...(item.to === "/" ? { activeOptions: { exact: true } } : {})}
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function WhatsAppButton() {
  return (
    <Button asChild variant="whatsapp" size="icon" className="whatsapp-float">
      <a
        href={whatsappLink(site.messages.contact)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar com a Prados no WhatsApp"
        title="Falar no WhatsApp"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.7A8.5 8.5 0 1 1 20.5 11.6Z" />
          <path d="M8.1 7.6c-.6.5-.8 1.2-.5 2.1 1 2.8 3 4.8 5.9 5.7.8.2 1.5 0 2-.6l.6-.9-2.5-1.3-.9 1c-1.5-.7-2.7-1.9-3.4-3.3l.9-.8-1.2-2.5-.9.6Z" />
        </svg>
      </a>
    </Button>
  );
}
