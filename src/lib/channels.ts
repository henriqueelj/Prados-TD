import { getRating, type RatingEntry } from "@/lib/ratings";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

export type Channel = {
  id: string;
  title: string;
  text: string;
  href: string;
  cta: string;
  /** Avaliação da plataforma, só quando preenchida. */
  rating?: RatingEntry;
};

/** Canais de compra: só entram iFood/99 com link preenchido; o WhatsApp sempre aparece. */
export function getChannels(): Channel[] {
  const page = site.pages["onde-comprar"];
  const channels: Channel[] = [];
  if (site.channels.ifood) {
    const rating = getRating("ifood");
    channels.push({
      id: "ifood",
      title: page.ifoodTitle,
      text: page.ifoodText,
      href: site.channels.ifood,
      cta: site.cta.ifood,
      ...(rating ? { rating } : {}),
    });
  }
  if (site.channels.noveNove) {
    const rating = getRating("ninetynine");
    channels.push({
      id: "99",
      title: page.noveNoveTitle,
      text: page.noveNoveText,
      href: site.channels.noveNove,
      cta: site.cta.noveNove,
      ...(rating ? { rating } : {}),
    });
  }
  channels.push({
    id: "whatsapp",
    title: page.whatsappTitle,
    text: page.whatsappText,
    href: whatsappLink(site.messages.buy),
    cta: page.whatsappCta,
  });
  return channels;
}
