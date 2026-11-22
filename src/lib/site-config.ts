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
  | "process"
  | "restaurants"
  | "reviews"
  | "flavorsFill"
  | "catalogLeft"
  | "catalogRight"
  | "groupLaranja"
  | "groupNovos";
export type Illustration = { src: string; alt: string };

export type Platform = "google" | "ifood" | "ninetynine";

/** Comentário de cliente. example: true = dado fictício do modo protótipo (sempre exibido com selo). */
export type Review = {
  id: string;
  platform: Platform;
  /** Autor como aparece na plataforma */
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  /** Texto exato do comentário */
  text: string;
  date?: string;
  url?: string;
  example?: boolean;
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
      price: 8.75,
      image: image(
        "sucos/laranja-300ml.webp",
        "Garrafa de suco de laranja Prados, 300 ml",
        224,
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
      price: 20.25,
      image: image("sucos/laranja-1l.webp", "Garrafa de suco de laranja Prados, 1 litro", 230, 776),
      imageScale: 0.84,
    },
    {
      id: "laranja-2l",
      fruit: "laranja",
      category: "suco-de-laranja",
      name: "Suco de laranja",
      size: "2 litros",
      price: 35.1,
      image: image(
        "sucos/laranja-2l.webp",
        "Garrafa de suco de laranja Prados, 2 litros",
        282,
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
      price: 55.35,
      image: image(
        "sucos/laranja-3-2l.webp",
        "Garrafa de suco de laranja Prados, 3,2 litros",
        292,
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
      price: 67.5,
      image: image(
        "sucos/laranja-5l.webp",
        "Garrafão de suco de laranja Prados, 5 litros",
        372,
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
      price: 20.25,
      image: image("sucos/goiaba-1l.webp", "Garrafa de suco de goiaba Prados, 1 litro", 210, 719),
      imageScale: 0.84,
    },
    {
      id: "caju-1l",
      fruit: "caju",
      category: "novos-sabores",
      name: "Suco de caju",
      size: "1 litro",
      price: 20.25,
      image: image("sucos/caju-1l.webp", "Garrafa de suco de caju Prados, 1 litro", 212, 720),
      imageScale: 0.84,
    },
  ] as Product[],
  pricing: {
    label: "Preços de delivery (iFood e 99)",
    wholesaleNote: "Tabela de atacado para restaurantes sob consulta",
  },
  // Espaços para ilustrações (vazio = forma decorativa suave). Coloque o arquivo em public/images/illustrations/
  // e informe o caminho em src (ex.: "/images/illustrations/processo.svg") e um alt descritivo.
  illustrations: {
    process: { src: "", alt: "" },
    restaurants: { src: "", alt: "" },
    // decora a seção de avaliações
    reviews: { src: "", alt: "" },
    // Catálogo: cantos do cabeçalho da seção (esquerda e direita), perto de cada grupo de sabores,
    // e a célula vazia no fim de uma fileira do grid (quadrada). Estilo sketch/cartoon.
    catalogLeft: { src: "", alt: "" },
    catalogRight: { src: "", alt: "" },
    groupLaranja: { src: "", alt: "" },
    groupNovos: { src: "", alt: "" },
    flavorsFill: { src: "", alt: "" },
  } as Record<IllustrationKey, Illustration>,
  // Cabeçalho do catálogo (home e /produtos)
  catalogHeader: {
    eyebrow: "NOSSO CATÁLOGO",
    titleA: "Feito de fruta.",
    titleB: "Feito pra você.",
    subtitle:
      "Sucos naturais em vários tamanhos, para a sua mesa, o seu balcão e o seu restaurante.",
  },
  // ======== AVALIAÇÕES ========
  // MODO PROTÓTIPO: enquanto true e sem comentários reais, a seção mostra dados FICTÍCIOS de exemplo,
  // sempre com o selo "Exemplo (protótipo)". ANTES DE PUBLICAR: defina como false.
  reviewsPrototype: true,
  // Comentários. Itens com example: true são fictícios (só aparecem no modo protótipo). Se houver
  // algum comentário real (sem example), só os reais são exibidos. Para publicar: apague os de exemplo
  // e cadastre os reais (texto exato, autor como na plataforma, nota, data opcional, link opcional).
  reviews: [
    {
      id: "ex-google-1",
      platform: "google",
      author: "Cliente exemplo",
      rating: 5,
      text: "Suco geladinho e saboroso. Chegou bem embalado.",
      example: true,
    },
    {
      id: "ex-google-2",
      platform: "google",
      author: "Cliente exemplo",
      rating: 4,
      text: "Ótimo para o dia a dia, a garrafa de 1 litro rende bastante.",
      example: true,
    },
    {
      id: "ex-ifood-1",
      platform: "ifood",
      author: "Cliente exemplo",
      rating: 5,
      text: "Atendimento educado e entrega no prazo.",
      example: true,
    },
    {
      id: "ex-ifood-2",
      platform: "ifood",
      author: "Cliente exemplo",
      rating: 5,
      text: "Gostei do sabor de goiaba, vou pedir de novo.",
      example: true,
    },
    {
      id: "ex-99-1",
      platform: "ninetynine",
      author: "Cliente exemplo",
      rating: 4,
      text: "Bom para servir no restaurante, o pessoal gostou.",
      example: true,
    },
    {
      id: "ex-99-2",
      platform: "ninetynine",
      author: "Cliente exemplo",
      rating: 5,
      text: "Preço justo e suco bem gostoso.",
      example: true,
    },
  ] as Review[],
  // Notas FICTÍCIAS de exemplo (só no modo protótipo e só quando site.ratings.<plataforma> estiver vazio)
  ratingExamples: {
    ifood: { rating: 4.8, count: 120 },
    ninetynine: { rating: 4.7, count: 85 },
  },
  // Temas citados nas avaliações do Google (REAL, fonte: Google, coletado em 2026-11-22)
  reviewThemes: [
    { label: "suco de laranja", count: 4 },
    { label: "ambiente limpo", count: 3 },
    { label: "lugar agradável", count: 2 },
    { label: "polpa", count: 2 },
    { label: "educado", count: 2 },
  ],
  reviewsText: {
    title: "O que dizem nossos clientes",
    subtitle: "Notas das plataformas e comentários de quem já pediu.",
    themesCaption: "Temas citados nas avaliações do Google",
    exampleBadge: "Exemplo (protótipo)",
    googleLink: "Ver no Google Maps",
    platforms: { google: "Google", ifood: "iFood", ninetynine: "99" },
  },
  // Faixas de foto em largura total. focus = object-position (desktop / celular).
  bands: {
    orchard: {
      srcSet: "/images/pomar-1600.webp 1600w, /images/pomar-2048.webp 2048w",
      src: "/images/pomar-1600.webp",
      width: 2048,
      height: 768,
      alt: "Vista aérea de pomar de laranjeiras ao entardecer",
      focus: { desktop: "50% 50%", mobile: "42% 50%" },
    },
    breakfast: {
      srcSet: "/images/cafe-1600.webp 1600w, /images/cafe-2048.webp 2048w",
      src: "/images/cafe-1600.webp",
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
    band: {
      text: "Suco de laranja natural, direto para a sua mesa.",
      cta: "Como fazemos",
    },
    finalCta: {
      title: "Experimente a Prados.",
      text: "Peça pelo iFood, pelo 99 ou fale com a gente.",
    },
  },
  navigation: [
    { label: "Produtos", to: "/produtos" },
    { label: "Para restaurantes", to: "/restaurantes" },
    { label: "Avaliações", to: "/avaliacoes" },
    { label: "Contato", to: "/contato" },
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
    avaliacoes: {
      eyebrow: "AVALIAÇÕES",
      title: "O que dizem nossos clientes",
      description: "Notas das plataformas e comentários de quem já pediu.",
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
