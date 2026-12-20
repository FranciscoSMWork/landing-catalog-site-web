export type TemplateCategory = "minimalista" | "moderno" | "dark" | "pessoal" | "institucional";

export interface Template {
  id: string;
  slug: string;
  name: string;
  description: string;
  commercialTitle?: string;
  details?: string[];
  commercialNotice?: string;
  seoDescription?: string;
  category: TemplateCategory;
  thumbnail: string;
  images: string[];
  demoUrl?: string;
  features: string[];
  active: boolean;
}
