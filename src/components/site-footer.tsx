import { Link } from "@tanstack/react-router";
import { BrandLogo } from "@/components/brand-logo";
import { RatingBadge } from "@/components/rating-badge";
import { getRating } from "@/lib/ratings";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

export function SiteFooter() {
  const google = getRating("google");
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" aria-label="Prados — início" className="footer-logo-plate">
            <BrandLogo />
          </Link>
          <p>{site.slogan}</p>
          {google && <RatingBadge entry={google} compact />}
        </div>
        <nav aria-label="Rodapé">
          <h2 className="footer-title">Navegue</h2>
          <ul>
            {site.navigation.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={item.to === "/" ? "footer-home" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="footer-title">Fale com a gente</h2>
          <ul>
            <li>
              <a
                href={whatsappLink(site.messages.contact)}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp: {site.phone}
              </a>
            </li>
            {site.instagram && (
              <li>
                <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
            )}
            {site.channels.ifood && (
              <li>
                <a href={site.channels.ifood} target="_blank" rel="noopener noreferrer">
                  {site.cta.ifood}
                </a>
              </li>
            )}
            {site.channels.noveNove && (
              <li>
                <a href={site.channels.noveNove} target="_blank" rel="noopener noreferrer">
                  {site.cta.noveNove}
                </a>
              </li>
            )}
            {site.addressLine && (
              <li>
                <address>{site.addressLine}</address>
              </li>
            )}
            {site.hours && <li>{site.hours}</li>}
          </ul>
        </div>
      </div>
      <p className="footer-copy">© {site.name}</p>
    </footer>
  );
}
