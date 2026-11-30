import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Heading } from "@/components/ui/Heading";
import { buttonStyles } from "@/components/ui/Button";
import { notFound } from "next/navigation";
import { TemplateDetails } from "@/components/templates/TemplateDetails";
import { templates } from "@/data/templates";
import { getTemplateBySlug, getTemplateSlugs, getTemplateAliases } from "@/lib/templates";

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = [...getTemplateSlugs(templates), ...getTemplateAliases(templates)];
  // Esta versão do export também exige um parâmetro com catálogo vazio.
  // O marcador técnico resulta em notFound(), nunca em um modelo fictício.
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "__empty__" }];
}

export async function generateMetadata({ params }: PageProps<"/modelos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateBySlug(templates, slug);
  if (!template) notFound();
  const title = `${template.name} | Landing Page Personalizável | Estúdio Web`;
  const url = `https://landing-catalog.web.app/modelos/${encodeURIComponent(template.slug)}/`;
  return {
    title,
    ...(slug !== template.slug ? { robots: { index: false, follow: true } } : {}),
    description: template.seoDescription ?? template.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description: template.seoDescription ?? template.description,
      url,
      images: [{ url: new URL(template.thumbnail, "https://landing-catalog.web.app").href, alt: `Apresentação do modelo ${template.name}` }],
    },
  };
}

export default async function TemplatePage({ params }: PageProps<"/modelos/[slug]">) {
  const { slug } = await params;
  const template = getTemplateBySlug(templates, slug);
  if (!template) notFound();
  if (slug !== template.slug) {
    return (
      <Section spacing="lg" aria-labelledby="compatibility-title">
        <Container variant="narrow">
          <Heading id="compatibility-title">Este modelo tem um novo endereço</Heading>
          <p className="mt-6 text-muted-foreground">Conheça o {template.name} na página atualizada.</p>
          <Link href={`/modelos/${template.slug}/`} className={buttonStyles({ size: "lg", className: "mt-8 w-full sm:w-auto" })}>Acessar {template.name}</Link>
        </Container>
      </Section>
    );
  }
  return <TemplateDetails template={template} />;
}
