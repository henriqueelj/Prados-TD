import { site, type Platform } from "@/lib/site-config";

/**
 * Logo oficial (site.platformLogos, sem alterações) seguido do nome da plataforma. Sem arquivo de logo,
 * mostra só o nome (placeholder). Nunca desenhe nem aproxime os logos: use só os arquivos oficiais.
 */
export function PlatformMark({ platform }: { platform: Platform }) {
  const logo = site.platformLogos[platform];
  return (
    <>
      {logo.src && <img className="platform-logo" src={logo.src} alt={logo.alt} />}
      <span className="platform-name">{site.reviewsText.platforms[platform]}</span>
    </>
  );
}
