import type { Template } from "@/types/template";

export const templates: Template[] = [
  {
    id: "flowdesk",
    slug: "flowdesk",
    name: "FlowDesk",
    description: "Landing page moderna e profissional para apresentar softwares, plataformas SaaS e serviços digitais, destacando funcionalidades, benefícios e planos comerciais.",
    category: "saas",
    thumbnail: "/images/templates/flowdesk/cover.webp",
    images: ["/images/templates/flowdesk/dashboard.svg"],
    demoUrl: "https://landing-saas-demo.web.app",
    features: [
      "Design moderno e profissional.",
      "Layout responsivo.",
      "Identidade visual personalizável.",
      "Apresentação de funcionalidades.",
      "Seção de benefícios.",
      "Demonstração visual do produto.",
      "Seção de planos comerciais.",
      "Perguntas frequentes.",
      "Chamadas para ação.",
      "Estrutura preparada para SEO.",
      "Integração com canais de contato.",
    ],
    active: true,
  },
  {
    id: "bemviver",
    slug: "bemviver",
    name: "BemViver",
    commercialTitle: "BemViver — Landing Page para Produtos e Bem-estar",
    description: "Landing page moderna e responsiva para apresentação e divulgação de produtos, com destaque para benefícios, diferenciais e chamadas para ação.",
    details: [
      "O BemViver é um modelo de landing page desenvolvido para empresas e marcas que desejam apresentar seus produtos de maneira clara, profissional e atrativa.",
      "Sua estrutura permite destacar características, benefícios, diferenciais, informações de utilização e perguntas frequentes, conduzindo o visitante aos canais de contato ou compra configurados pela empresa.",
      "Embora sua demonstração utilize uma identidade relacionada à saúde e ao bem-estar, o template pode ser personalizado para diferentes segmentos de produtos físicos, de acordo com a identidade visual e os objetivos comerciais de cada cliente.",
    ],
    commercialNotice: "A contratação é da landing page personalizável. O produto e o depoimento da demonstração são ilustrativos. Não inclui e-commerce, carrinho, checkout, pagamentos, estoque, banco de dados, painel administrativo ou sistema de pedidos. Os canais externos dependem de configuração e do escopo contratado.",
    seoDescription: "Conheça o BemViver, um modelo de landing page responsiva e personalizável para apresentação de produtos, marcas de saúde, beleza e bem-estar.",
    category: "produtos",
    thumbnail: "/images/templates/bemviver/cover.webp",
    images: [],
    demoUrl: "https://landing-wellness-demo.web.app",
    features: [
      "Design moderno e profissional.",
      "Layout responsivo.",
      "Identidade visual personalizável.",
      "Apresentação visual do produto.",
      "Seção de benefícios.",
      "Seção de características e diferenciais.",
      "Informações sobre utilização do produto.",
      "Seção de depoimentos com conteúdo demonstrativo.",
      "Perguntas frequentes.",
      "Chamadas para ação.",
      "Estrutura preparada para SEO.",
      "Canais de contato configuráveis conforme o escopo contratado.",
    ],
    active: true,
  },
];

/* Exemplo exclusivamente fictício para orientar o cadastro. Não é renderizado.
{
  id: "exemplo-ficticio",
  slug: "exemplo-ficticio",
  name: "Modelo fictício — substituir antes de publicar",
  description: "Descrição ilustrativa; substituir pelos dados do modelo aprovado.",
  category: "profissionais",
  thumbnail: "/images/templates/exemplo-ficticio/capa.webp",
  images: ["/images/templates/exemplo-ficticio/detalhe.webp"],
  // demoUrl: informar apenas uma URL http(s) real de demonstração.
  features: ["Característica ilustrativa"],
  active: false,
}
*/
