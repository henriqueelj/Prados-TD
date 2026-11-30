import catalogLeft from "@/assets/illustrations/catalog-left.svg";
import catalogRight from "@/assets/illustrations/catalog-right.svg";
import groupLaranja from "@/assets/illustrations/group-laranja.svg";
import groupNovos from "@/assets/illustrations/group-novos.svg";
import copoSuco from "@/assets/copo-suco.webp";
import logoPrados from "@/assets/logo-prados.png";
import hero from "@/assets/illustrations/hero.svg";
import process from "@/assets/illustrations/process.svg";

/**
 * Logos oficiais das plataformas (google, ifood e 99, em .svg/.png/.webp) ficam em src/assets/logos/ e
 * aparecem sozinhos nos cards de avaliação. Sem o arquivo, o site mostra o nome em texto (placeholder).
 */
const logoFiles = import.meta.glob("../assets/logos/*.{svg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
const logoUrl = (name: string): string =>
  Object.entries(logoFiles).find(([path]) =>
    new RegExp(`/${name}\\.(svg|png|webp)$`).test(path),
  )?.[1] ?? "";

/**
 * Conteúdo editável do site. Campos com string vazia ('') são "dados ainda não
 * informados": nenhum componente os renderiza enquanto estiverem vazios, e o
 * JSON-LD também os omite. Preencha aqui quando tiver a informação.
 */

export type SiteImage = { src: string; alt: string; width: number; height: number };

export type Fruit = "laranja" | "caju" | "goiaba";

export type Category = { id: string; title: string; description: string; fruit: Fruit };

/** Uma célula do grid de sucos = um item do catálogo (sabor + tamanho). */
export type Product = {
  /** Slug usado na âncora: /produtos#<id> */
  id: string;
  category: string;
  /** Acento de cor do suco (laranja, caju ou goiaba). */
  fruit: Fruit;
  name: string;
  size: string;
  price: number;
  /** null = sem foto (a célula mantém um fundo verde-claro neutro; nunca reutilize a foto de outro sabor). */
  image: SiteImage | null;
  /** Altura da garrafa dentro da célula (1 = altura inteira). Todas as fotos estão aparadas, então a escala = proporção real entre embalagens. */
  imageScale: number;
};

export type IllustrationKey =
  "hero" | "process" | "reviews" | "catalogLeft" | "catalogRight" | "groupLaranja" | "groupNovos";
export type Illustration = { src: string; alt: string };

export type Platform = "google" | "ifood" | "ninetynine";

/** count: número, ou texto como "50+" quando a plataforma não mostra o número exato. */
export type Rating = { rating: number | ""; count: number | string; url: string };

const image = (file: string, alt: string, width: number, height: number): SiteImage => ({
  src: `${import.meta.env.BASE_URL}images/${file}`,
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
 * Coletado em 2026-11-22: Google 4,4 (35), iFood 5,0 (89 avaliações no total), 99 4,9 (50+).
 */
const ratings: Record<"google" | "ifood" | "ninetynine", Rating> = {
  google: { rating: 4.4, count: 35, url: mapsSearchUrl },
  ifood: { rating: 5, count: 89, url: ifoodUrl },
  // o app do 99 mostra "50+ Ratings": mantido como "50+", sem converter em número
  ninetynine: { rating: 4.9, count: "50+", url: noveNoveUrl },
};

/**
 * Programa de fidelidade DEMONSTRATIVO (trabalho acadêmico): tudo roda no navegador, sem servidor.
 * Pontos de uma venda = piso do valor pago (1 ponto por R$ 1). Resgate de um produto = 10 × piso do preço.
 * Os brindes são todos os itens de `products` que têm preço; nada aqui repete valores de produto.
 */
const loyalty = {
  enabled: true,
  demoMode: true,
  showInMenu: true,
  pointsPerReal: 1,
  rewardMultiplier: 10,
  rounding: "floor" as const,
  /** Multiplicador de pontos por tamanho (chave = tamanho do produto, ex.: "1 litro"). Padrão 1. */
  bonusBySize: {} as Record<string, number>,
  /** PIN do balcão: apenas para demonstração, sem segurança real. */
  pin: "1234",
  copy: {
    eyebrow: "FIDELIDADE",
    title: "Seu cartão Prados",
    subtitle: "Acumule pontos nas compras no balcão e troque por suco.",
    demoBadge: "Demonstração",
    howTitle: "Como funciona",
    steps: [
      { title: "Compre no balcão", text: "Receba o código no talão." },
      { title: "Informe o código", text: "Os pontos entram no seu cartão." },
      { title: "Troque por suco", text: "Escolha o brinde e mostre o voucher no balcão." },
    ],
    rules:
      "1 ponto a cada R$ 1 pago no balcão. Pedidos de iFood e 99 não contam. Pontos sem validade.",
    privacy: "Sem cadastro e sem CPF: os dados ficam só neste aparelho.",
    strip: {
      title: "Compre, acumule pontos e troque por suco.",
      text: "Seu cartão de fidelidade, sem cadastro.",
      cta: "Ver meu cartão",
    },
  },
  whatsapp: {
    intro: "Olá, Prados! Segue o comprovante do meu cartão de fidelidade.",
    balance: "Saldo",
    recent: "Últimos movimentos",
    empty: "Ainda não tenho movimentos.",
  },
};

export const site = {
  loyalty,
  name: "Prados Sucos Naturais",
  slogan: "Do pomar ao seu copo",
  // Logo original, sem redimensionar nem comprimir (src/assets/logo-prados.png, 1780×699)
  logo: logoPrados,
  logoSize: { width: 1780, height: 699 },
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
    // Ilustração do copo (src/assets/copo-suco.webp, fundo transparente)
    image: {
      src: copoSuco,
      alt: "Ilustração de um copo de suco de laranja com uma fatia de laranja e folhas ao lado",
      width: 687,
      height: 760,
    } as SiteImage,
  },
  categories: [
    {
      id: "suco-de-laranja",
      title: "Suco de laranja",
      description: "Suco 100% natural, sem conservantes, água ou açúcar adicionados",
      fruit: "laranja",
    },
    {
      id: "novos-sabores",
      title: "Novos sabores",
      description: "Feito com polpa de frutas, não fermentado, não alcoólico, sem glúten",
      fruit: "goiaba",
    },
  ] as Category[],
  // Fotos em public/images/sucos/ (recortadas, fundo transparente). Preços: delivery 99Food.
  products: [
    {
      id: "laranja-300ml",
      fruit: "laranja",
      category: "suco-de-laranja",
      name: "Suco de laranja",
      size: "300 ml",
      price: 6.5,
      image: image(
        "sucos/laranja-300ml.webp",
        "Garrafa de suco de laranja Prados, 300 ml",
        225,
        652,
      ),
      imageScale: 0.72,
    },
    {
      id: "laranja-1l",
      fruit: "laranja",
      category: "suco-de-laranja",
      name: "Suco de laranja",
      size: "1 litro",
      price: 16,
      image: image("sucos/laranja-1l.webp", "Garrafa de suco de laranja Prados, 1 litro", 230, 776),
      imageScale: 0.84,
    },
    {
      id: "laranja-2l",
      fruit: "laranja",
      category: "suco-de-laranja",
      name: "Suco de laranja",
      size: "2 litros",
      price: 27,
      image: image(
        "sucos/laranja-2l.webp",
        "Garrafa de suco de laranja Prados, 2 litros",
        283,
        774,
      ),
      imageScale: 0.92,
    },
    {
      id: "laranja-3-2l",
      fruit: "laranja",
      category: "suco-de-laranja",
      name: "Suco de laranja",
      size: "3,2 litros",
      price: 41,
      image: image(
        "sucos/laranja-3-2l.webp",
        "Garrafa de suco de laranja Prados, 3,2 litros",
        293,
        770,
      ),
      imageScale: 0.97,
    },
    {
      id: "laranja-5l",
      fruit: "laranja",
      category: "suco-de-laranja",
      name: "Suco de laranja",
      size: "5 litros",
      price: 58.5,
      image: image(
        "sucos/laranja-5l.webp",
        "Garrafão de suco de laranja Prados, 5 litros",
        376,
        771,
      ),
      imageScale: 1,
    },
    {
      id: "goiaba-1l",
      fruit: "goiaba",
      category: "novos-sabores",
      name: "Suco de goiaba",
      size: "1 litro",
      price: 16,
      image: image("sucos/goiaba-1l.webp", "Garrafa de suco de goiaba Prados, 1 litro", 213, 719),
      imageScale: 0.84,
    },
    {
      id: "caju-1l",
      fruit: "caju",
      category: "novos-sabores",
      name: "Suco de caju",
      size: "1 litro",
      price: 16,
      image: image("sucos/caju-1l.webp", "Garrafa de suco de caju Prados, 1 litro", 214, 719),
      imageScale: 0.84,
    },
  ] as Product[],
  pricing: {
    label: "Preços de delivery (iFood e 99)",
    wholesaleNote: "Tabela de atacado para restaurantes sob consulta",
  },
  // Ilustrações sketch (src/assets/illustrations/*.svg, decorativas: alt vazio). Para trocar por arquivos
  // seus, aponte src para outro arquivo (ex.: "/images/illustrations/minha.svg"). src vazio = o slot
  // não renderiza nada (espaço negativo) — nunca uma forma abstrata.
  illustrations: {
    hero: { src: hero, alt: "" },
    process: { src: process, alt: "" },
    catalogLeft: { src: catalogLeft, alt: "" },
    catalogRight: { src: catalogRight, alt: "" },
    groupLaranja: { src: groupLaranja, alt: "" },
    groupNovos: { src: groupNovos, alt: "" },
    // avaliações: sem ilustração
    reviews: { src: "", alt: "" },
  } as Record<IllustrationKey, Illustration>,
  // Imagem de compartilhamento (og:image / JSON-LD): a foto da laranja, que fica em public/images/.
  ogImage: image(
    "hero-laranja-folha.webp",
    "Laranja inteira com folha verde e gotas de água, sobre fundo branco",
    1536,
    1024,
  ),
  // Cabeçalho do catálogo (home e /produtos)
  catalogHeader: {
    eyebrow: "NOSSO CATÁLOGO",
    titleA: "Feito de fruta.",
    titleB: "Feito pra você.",
    subtitle:
      "Sucos naturais em vários tamanhos, para a sua mesa, o seu balcão e o seu restaurante.",
  },
  // ======== AVALIAÇÕES ========
  // MODO PROTÓTIPO (só para demonstração): quando true, e apenas fora de produção, a seção usa os dados
  // FICTÍCIOS de src/lib/review-examples.ts, sempre com selo. Em builds de produção esses dados nem
  // entram no bundle. Mantenha false.
  reviewsPrototype: false,
  // Logos oficiais (src/assets/logos/). Arquivo ausente = nome da plataforma em texto (placeholder).
  platformLogos: {
    google: { src: logoUrl("google"), alt: "Logo do Google" },
    ifood: { src: logoUrl("ifood"), alt: "Logo do iFood" },
    ninetynine: { src: logoUrl("99"), alt: "Logo do 99" },
  } as Record<Platform, { src: string; alt: string }>,
  reviewsText: {
    title: "O que dizem nossos clientes",
    subtitle: "Notas das plataformas e avaliações de quem já pediu.",
    googleLink: "Ver no Google Maps",
    platforms: { google: "Google", ifood: "iFood", ninetynine: "99" },
  },
  // Faixas de foto em largura total. focus = object-position (desktop / celular).
  bands: {
    orchard: {
      srcSet: `${import.meta.env.BASE_URL}images/pomar-1600.webp 1600w, ${import.meta.env.BASE_URL}images/pomar-2048.webp 2048w`,
      src: `${import.meta.env.BASE_URL}images/pomar-1600.webp`,
      width: 2048,
      height: 768,
      alt: "Vista aérea de pomar de laranjeiras ao entardecer",
      focus: { desktop: "50% 50%", mobile: "42% 50%" },
    },
    breakfast: {
      srcSet: `${import.meta.env.BASE_URL}images/cafe-1600.webp 1600w, ${import.meta.env.BASE_URL}images/cafe-2048.webp 2048w`,
      src: `${import.meta.env.BASE_URL}images/cafe-1600.webp`,
      width: 2048,
      height: 768,
      alt: "Mesa de madeira ao ar livre, vista de cima, com cesta de laranjas, copos e jarra de suco de laranja, laranjas cortadas, hortelã e pão fatiado",
      focus: { desktop: "50% 50%", mobile: "50% 50%" },
    },
  },
  home: {
    flavors: { viewAll: "Ver catálogo completo" },
    process: {
      id: "como-fazemos",
      eyebrow: "COMO FAZEMOS",
      title: "Da laranja ao seu copo.",
      description: "O caminho do suco, de forma simples.",
      steps: [
        { title: "A laranja", text: "Tudo começa pela laranja." },
        { title: "Espremida", text: "A laranja é espremida para virar suco." },
        { title: "Engarrafada", text: "O suco é engarrafado em tamanhos de 300 ml a 5 litros." },
        {
          title: "Mantido refrigerado",
          text: "O suco é um produto refrigerado e segue assim até chegar a você.",
        },
      ],
      coldChainTitle: "Cadeia de frio",
      coldChainText:
        "Por ser refrigerado, o suco deve ser guardado na geladeira assim que chegar ao restaurante.",
    },
    // Seção para restaurantes: só afirmações que o site já faz (tamanhos, cozinha, degustação, atacado).
    restaurants: {
      eyebrow: "PARA RESTAURANTES",
      title: "Suco de laranja pronto para o seu salão.",
      text: "Do copo de 300 ml ao garrafão de 5 litros, o suco chega para a sua operação.",
      points: [
        { title: "Tamanhos para cada operação", text: "De 300 ml a 5 litros." },
        { title: "Menos trabalho na cozinha", text: "Padronização no dia a dia do restaurante." },
        { title: "Degustação", text: "Prove o suco antes de decidir." },
        { title: "Tabela de atacado", text: "Sob consulta, pelo WhatsApp." },
      ],
      cta: "Solicitar degustação",
      secondary: "Ver catálogo",
    },
    // Headers com foto. Frases sem números, metas ou parcerias; se precisar de um dado factual, use [PLACEHOLDER].
    band: {
      title: "Laranja de verdade, do pomar ao copo.",
      text: "Suco de laranja natural, simples e fresco, para a sua mesa e o seu balcão.",
      cta: "Solicitar degustação",
    },
    finalCta: {
      title: "Feito aqui, pra quem é daqui.",
      text: "Suco de laranja da nossa cidade. Peça pelo iFood, pelo 99 ou fale com a gente.",
      cta: "Saiba mais",
    },
  },
  navigation: [
    { label: "Produtos", to: "/produtos" },
    { label: "Avaliações", to: "/avaliacoes" },
    { label: "Página principal", to: "/" },
    { label: "Contato", to: "/contato" },
    ...(loyalty.enabled && loyalty.showInMenu
      ? [{ label: "Fidelidade", to: "/fidelidade" } as const]
      : []),
  ] as const,
  cta: {
    tasting: "Solicitar degustação",
    ifood: "Pedir pelo iFood",
    noveNove: "Pedir pelo 99",
    // rótulos curtos dos cards de produto
    ifoodShort: "iFood",
    noveNoveShort: "99",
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
      metaDescription:
        "Catálogo de sucos Prados em Goiânia: laranja de 300 ml a 5 litros, goiaba e caju. Tabela de atacado para restaurantes sob consulta.",
    },
    avaliacoes: {
      eyebrow: "AVALIAÇÕES",
      title: "O que dizem nossos clientes",
      description: "Notas das plataformas e avaliações de quem já pediu.",
      metaDescription:
        "Avaliações da Prados Sucos Naturais em Goiânia: nota no Google e temas citados pelos clientes.",
    },
    contato: {
      eyebrow: "CONTATO",
      title: "Vamos conversar?",
      description: "Fale com a Prados pelo WhatsApp ou deixe os dados do seu restaurante.",
      metaDescription:
        "Fale com a Prados Sucos Naturais pelo WhatsApp ou envie os dados do seu restaurante para solicitar uma degustação.",
      cta: "Chamar no WhatsApp",
      formTitle: "Receba uma degustação",
      formText:
        "Conte um pouco sobre o seu restaurante. Ao enviar, abrimos o WhatsApp com a mensagem pronta.",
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
