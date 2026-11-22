import { afterEach, describe, expect, it } from "vitest";
import { getChannels } from "@/lib/channels";
import { localBusinessJsonLd, pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";

const original = {
  url: site.url,
  city: site.city,
  instagram: site.instagram,
  hours: site.hours,
  openingHoursSchema: site.openingHoursSchema,
  ifood: site.channels.ifood,
  noveNove: site.channels.noveNove,
};

afterEach(() => {
  site.url = original.url;
  site.city = original.city;
  site.instagram = original.instagram;
  site.hours = original.hours;
  site.openingHoursSchema = original.openingHoursSchema;
  site.channels.ifood = original.ifood;
  site.channels.noveNove = original.noveNove;
});

describe("Dados desconhecidos ficam vazios e não aparecem", () => {
  it("não deixa placeholder em nenhum campo de texto do site", () => {
    const text = JSON.stringify(site);
    expect(text).not.toMatch(/\[CIDADE\]|ilustrativ|a confirmar/i);
  });

  it("onde comprar mostra só o WhatsApp quando iFood e 99 estão vazios", () => {
    site.channels.ifood = "";
    site.channels.noveNove = "";
    const channels = getChannels();
    expect(channels.map((c) => c.id)).toEqual(["whatsapp"]);
  });

  it("onde comprar mostra iFood e 99 quando preenchidos, com WhatsApp sempre", () => {
    expect(getChannels().map((c) => c.id)).toEqual(["ifood", "99", "whatsapp"]);
  });

  it("JSON-LD omite campos vazios", () => {
    const data = localBusinessJsonLd();
    expect(data["@type"]).toBe("LocalBusiness");
    expect(data["telephone"]).toBe(site.phone);
    for (const key of ["url", "image", "sameAs", "openingHours"]) {
      expect(data).not.toHaveProperty(key);
    }
  });

  it("JSON-LD inclui os campos quando preenchidos", () => {
    site.url = "https://exemplo.com.br";
    site.instagram = "https://instagram.com/prados";
    site.openingHoursSchema = "Mo-Fr 08:00-18:00";
    const data = localBusinessJsonLd();
    expect(data["url"]).toBe("https://exemplo.com.br");
    expect(data["sameAs"]).toEqual(["https://instagram.com/prados"]);
    expect(data["openingHours"]).toBe("Mo-Fr 08:00-18:00");
    expect(data["address"]).toMatchObject({ addressLocality: "Goiânia" });
    expect(String(data["image"])).toContain("https://exemplo.com.br/images/");
  });

  it("head não tem canonical, og:url nem og:image sem site.url", () => {
    const head = pageHead({ title: "Produtos", description: "d", path: "/produtos" });
    expect(head.links).toEqual([]);
    const props = head.meta.map((m) => ("property" in m ? m.property : undefined));
    expect(props).not.toContain("og:url");
    expect(props).not.toContain("og:image");
    expect(head.meta).toContainEqual({ name: "twitter:card", content: "summary" });
  });

  it("head ganha canonical, og:url e og:image com site.url", () => {
    site.url = "https://exemplo.com.br";
    const head = pageHead({ title: "Produtos", description: "d", path: "/produtos" });
    expect(head.links).toEqual([{ rel: "canonical", href: "https://exemplo.com.br/produtos" }]);
    const props = head.meta.map((m) => ("property" in m ? m.property : undefined));
    expect(props).toContain("og:url");
    expect(props).toContain("og:image");
    expect(props).toContain("og:locale");
    expect(head.meta).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
  });
});
