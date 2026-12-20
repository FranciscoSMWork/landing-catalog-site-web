import type { Template, TemplateCategory } from "@/types/template";

export const templateCategoryLabels: Record<TemplateCategory, string> = {
  minimalista: "Elegante e minimalista",
  moderno: "Dinâmico e sofisticado",
  dark: "Dark Premium",
  pessoal: "Página pessoal",
  institucional: "Institucional para empresas",
};

// Compatibilidade centralizada; aliases não são novos registros comerciais.
export const templateSlugAliases: Readonly<Record<string, string>> = {
  bemviver: "essencial",
  flowdesk: "moderno",
};

export function resolveTemplateSlug(slug: string): string {
  return Object.hasOwn(templateSlugAliases, slug) ? templateSlugAliases[slug] : slug;
}

export function getTemplateAliases(templates: readonly Template[]): string[] {
  return Object.keys(templateSlugAliases).filter((alias) =>
    getTemplateBySlug(templates, alias) !== undefined,
  );
}

export function getActiveTemplates(templates: readonly Template[]): Template[] {
  return templates.filter((template) => template.active);
}

export function filterTemplatesByCategory<T extends { category: TemplateCategory }>(
  templates: readonly T[], category: TemplateCategory | "todos",
): T[] {
  return templates.filter((template) => category === "todos" || template.category === category);
}

export function getTemplateBySlug(templates: readonly Template[], slug: string): Template | undefined {
  return getActiveTemplates(templates).find((template) => template.slug === resolveTemplateSlug(slug));
}

export function getTemplateSlugs(templates: readonly Template[]): string[] {
  return getActiveTemplates(templates).map((template) => template.slug);
}
