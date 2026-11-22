/**
 * Conteúdo editável do site. Campos com string vazia ('') são "dados ainda não
 * informados": nenhum componente os renderiza enquanto estiverem vazios, e o
 * JSON-LD também os omite. Preencha aqui quando tiver a informação.
 */

export type SiteImage = { src: string; alt: string; width: number; height: number };

/** Foto de embalagem. imageScale = altura da garrafa dentro da área de imagem do card (1 = área inteira). */
export type CatalogImage = SiteImage & { imageScale: number };

export type SizeOption = { size: string; price: number };

export type Product = {
  id: string;
  name: string;
  /** Vazio = card sem foto (nunca reutilize a foto de outro sabor). */
  images: CatalogImage[];
  sizes: SizeOption[];
};

export type Category = {
  id: string;
  title: string;
  description: string;
  products: Product[];
};

export type Rating = { rating: number | ""; count: number | ""; url: string };

const image = (file: string, alt: string, width: number, height: number): SiteImage => ({
  src: `/images/${file}`,
  alt,
  width,
  height,
});

const address = {
  street: "R. 233, 579",
  district: "Leste Universitário",
  city: "Goiânia",
  state: "GO",
  postalCode: "74605-120",
  country: "Brasil",
};
const addressLine = `${address.street} - ${address.district}, ${address.city} - ${address.state}, ${address.postalCode}, ${address.country}`;
const mapsQuery = encodeURIComponent(addressLine);
const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

const ifoodUrl =
  "https://www.ifood.com.br/delivery/goiania-go/prados-sucos-naturais-setor-leste-universitario/60c1ab8f-00db-4d63-bdb5-f493c10bf4eb";
const noveNoveUrl = "https://99app.com/99food/goiania/prados-sucos-naturais/5764608491084579339/";

/**
 * Avaliações das plataformas. Só são exibidas quando rating E count estão preenchidos.
 * Coletado em 2026-11-22: Google 4,4 (35 avaliações). iFood e 99: não lidos (página do iFood
 * bloqueia leitura automatizada; 99 sem avaliações encontradas) — preencher manualmente.
 */
const ratings: Record<"google" | "ifood" | "ninetynine", Rating> = {
  google: { rating: 4.4, count: 35, url: mapsSearchUrl },
  ifood: { rating: "", count: "", url: ifoodUrl },
  ninetynine: { rating: "", count: "", url: noveNoveUrl },
};

export const site = {
  name: "Prados Sucos Naturais",
  slogan: "Do pomar ao seu copo",
  logo: "/images/logo.png",
  // Preencher quando houver (todos opcionais; vazio = não aparece no site):
  url: "", // ex.: 'https://www.seudominio.com.br' (ativa canonical, og:url e og:image)
  city: address.city,
  address,
  addressLine,
  addressTitle: "Onde estamos",
  maps: {
    title: "Mapa com a localização da Prados Sucos Naturais em Goiânia",
    embedUrl: `https://www.google.com/maps?q=${mapsQuery}&output=embed`,
    searchUrl: mapsSearchUrl,
  },
  ratings,
  // Preços de delivery (fonte: 99Food). false = o site não mostra preço nenhum.
  showPrices: true,
  hours: "", // texto exibido, ex.: 'Seg a sex, das 8h às 18h'
  openingHoursSchema: "", // formato schema.org, ex.: 'Mo-Fr 08:00-18:00'
  instagram: "", // URL completa do perfil
  channels: {
    ifood: ifoodUrl, // URL da loja no iFood
    noveNove: noveNoveUrl, // URL da loja no 99
  },
  // WhatsApp comercial (somente dígitos, com DDI)
  whatsappNumber: "556291064401",
  phone: "+55 62 9106-4401",
  seoDescription:
    "Prados Sucos Naturais: suco de laranja em Goiânia, de 300 ml a 5 litros, para restaurantes. Solicite uma degustação.",
  messages: {
    tasting:
      "Olá, Prados! Sou de um restaurante e quero solicitar uma degustação do suco de laranja.",
    catalog: "Olá, Prados! Quero conhecer o catálogo e a tabela de atacado.",
    contact: "Olá, Prados! Gostaria de conversar com a equipe.",
    buy: "Olá, Prados! Quero saber onde comprar o suco.",
    partner: "Olá, Prados! Quero conhecer o catálogo.",
  },
  hero: {
    eyebrow: "SUCO DE LARANJA PARA RESTAURANTES",
    title: "Do pomar",
    accent: "ao seu copo",
    subtitle:
      "Suco de laranja de 300 ml a 5 litros para o seu restaurante: padronização e menos trabalho na cozinha.",
    restaurantCta: "Sou restaurante",
    buyCta: "Quero comprar",
    image: image(
      "hero-laranja-folha.webp",
      "Laranja inteira com folha verde e gotas de água, sobre fundo branco",
      1536,
      1024,
    ),
  },
  benefits: {
    title: "Vantagens para a cozinha do restaurante",
    items: [
      { title: "Padronização", text: "O mesmo suco em cada copo servido." },
      { title: "Rendimento", text: "Você compra o suco, não a casca e o bagaço." },
      {
        title: "Menos mão de obra",
        text: "Sem descascar, espremer e lavar equipamento a cada pedido.",
      },
      { title: "Mais tempo", text: "Equipe livre para atender no horário de pico." },
    ],
  },
  catalog: [
    {
      id: "suco-de-laranja",
      title: "Suco de laranja",
      description: "Suco 100% natural, sem conservantes, água ou açúcar adicionados",
      products: [
        {
          id: "laranja",
          name: "Laranja",
          // Fotos reais só de 300 ml e 1 L. Para 2 L, 3,2 L e 5 L, acrescente imagens aqui.
          images: [
            {
              ...image(
                "garrafa-300ml.webp",
                "Garrafa de 300 ml de suco de laranja Prados",
                332,
                1000,
              ),
              imageScale: 0.7,
            },
            {
              ...image(
                "garrafa-1l.webp",
                "Garrafa de 1 litro de suco de laranja Prados",
                292,
                1000,
              ),
              imageScale: 1,
            },
          ],
          sizes: [
            { size: "300 ml", price: 8.75 },
            { size: "1 litro", price: 20.25 },
            { size: "2 litros", price: 35.1 },
            { size: "3,2 litros", price: 55.35 },
            { size: "5 litros", price: 67.5 },
          ],
        },
      ],
    },
    {
      id: "novos-sabores",
      title: "Novos sabores",
      description: "Feito com polpa de frutas, não fermentado, não alcoólico, sem glúten",
      products: [
        { id: "goiaba", name: "Goiaba", images: [], sizes: [{ size: "1 litro", price: 20.25 }] },
        { id: "caju", name: "Caju", images: [], sizes: [{ size: "1 litro", price: 20.25 }] },
      ],
    },
  ] as Category[],
  pricing: {
    label: "Preços de delivery (iFood e 99)",
    wholesaleNote: "Tabela de atacado para restaurantes sob consulta",
  },
  navigation: [
    { label: "Produtos", to: "/produtos" },
    { label: "Para restaurantes", to: "/restaurantes" },
    { label: "Onde comprar", to: "/onde-comprar" },
    { label: "Contato", to: "/contato" },
  ] as const,
  cta: {
    tasting: "Solicitar degustação",
    ifood: "Pedir pelo iFood",
    noveNove: "Pedir pelo 99",
    whatsapp: "Falar no WhatsApp",
    directions: "Como chegar",
  },
  pages: {
    home: {
      title: "Suco de laranja natural para restaurantes",
      description:
        "Suco de laranja natural em Goiânia, de 300 ml a 5 litros, para restaurantes. Padronização, rendimento e menos mão de obra. Solicite uma degustação.",
    },
    produtos: {
      eyebrow: "PRODUTOS",
      title: "Catálogo Prados",
      description: "Suco de laranja de 300 ml a 5 litros, além de goiaba e caju.",
      metaDescription:
        "Catálogo de sucos Prados em Goiânia: laranja de 300 ml a 5 litros, goiaba e caju. Tabela de atacado para restaurantes sob consulta.",
      cta: "Pedir a tabela de atacado",
    },
    restaurantes: {
      eyebrow: "PARA RESTAURANTES",
      title: "Suco de laranja pronto, sem espremer na hora.",
      description:
        "Espremer na hora tem seu charme, mas pesa na rotina da cozinha. Veja o que muda com o suco pronto.",
      metaDescription:
        "Suco de laranja pronto para restaurantes: padronização, rendimento e menos mão de obra e tempo na cozinha. Solicite uma degustação.",
      objectionTitle: "Prefiro espremer na hora",
      objectionIntro:
        "Faz sentido. Mas pense no que a espremida na hora pede da sua equipe todos os dias:",
      points: [
        {
          title: "Padronização",
          text: "Cada laranja é de um jeito. Com suco pronto, o copo chega com o mesmo padrão.",
        },
        { title: "Rendimento", text: "Você compra suco, e não casca e bagaço para descartar." },
        {
          title: "Menos mão de obra",
          text: "Ninguém para o serviço para descascar, espremer e lavar o equipamento.",
        },
        {
          title: "Menos tempo",
          text: "O suco sai da geladeira para o copo, inclusive no horário de pico.",
        },
      ],
      formTitle: "Receba uma degustação",
      formText:
        "Conte um pouco sobre o seu restaurante. Ao enviar, abrimos o WhatsApp com a mensagem pronta.",
      image: image(
        "fatia-laranja.webp",
        "Fatia de laranja suculenta sobre fundo branco",
        1000,
        667,
      ),
    },
    "onde-comprar": {
      eyebrow: "ONDE COMPRAR",
      title: "Escolha como comprar.",
      description: "Peça pelos aplicativos ou fale direto com a Prados pelo WhatsApp.",
      metaDescription:
        "Onde comprar o suco de laranja Prados: iFood, 99 e WhatsApp. Restaurantes podem pedir a tabela de atacado.",
      whatsappTitle: "WhatsApp",
      whatsappText: "Atacado, degustação e dúvidas: fale direto com a Prados.",
      whatsappCta: "Chamar no WhatsApp",
      ifoodTitle: "iFood",
      ifoodText: "Peça pelo aplicativo.",
      noveNoveTitle: "99",
      noveNoveText: "Peça pelo aplicativo.",
      openCta: "Abrir",
    },
    contato: {
      eyebrow: "CONTATO",
      title: "Vamos conversar?",
      description: "Fale com a Prados pelo WhatsApp ou deixe os dados do seu restaurante.",
      metaDescription:
        "Fale com a Prados Sucos Naturais pelo WhatsApp ou envie os dados do seu restaurante para solicitar uma degustação.",
      cta: "Chamar no WhatsApp",
    },
    p: {
      eyebrow: "BEM-VINDO",
      title: "Conheça a Prados.",
      description: "Veja o catálogo ou fale direto com a gente.",
      metaDescription: "Conheça o catálogo da Prados Sucos Naturais ou fale direto pelo WhatsApp.",
      catalogCta: "Ver catálogo",
      whatsappCta: "Falar no WhatsApp",
    },
  },
};
