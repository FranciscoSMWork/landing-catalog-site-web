import type { Metadata } from "next";
import Link from "next/link";
import { AccountingSystemSection } from "@/components/systems/AccountingSystemSection";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { TemplateGrid } from "@/components/templates/TemplateGrid";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { templates } from "@/data/templates";
import { getActiveTemplates } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Modelos de Landing Pages Personalizáveis | Maier Web",
  description: "Conheça nossos modelos de landing pages responsivas e personalizáveis. Escolha o design e a estrutura que mais combinam com sua marca.",
  alternates: { canonical: "https://maierweb.com.br/modelos/" },
  openGraph: {
    type: "website",
    title: "Modelos de Landing Pages Personalizáveis | Maier Web",
    description: "Escolha o design e a estrutura que mais combinam com sua marca. Personalizamos sua landing page conforme a proposta do projeto.",
    url: "https://maierweb.com.br/modelos/",
  },
};

export default function TemplatesPage() {
  const activeTemplates = getActiveTemplates(templates);
  return (
    <>
      <Section spacing="lg" aria-labelledby="catalog-title" className="bg-band">
        <Container>
          <div className="max-w-reading">
            <Badge onBand>NOSSOS MODELOS</Badge>
            <Heading id="catalog-title" className="mt-6 text-balance">Encontre o modelo ideal para sua marca</Heading>
            <p className="mt-6 text-foreground/75 sm:text-lg">Escolha a estrutura que mais combina com seu negócio. Personalizamos textos, imagens, cores e identidade visual de acordo com a proposta do seu projeto.</p>
          </div>
        </Container>
      </Section>
      <Section aria-labelledby="available-templates-title">
        <Container>
          <Heading level="h2" id="available-templates-title" className="mb-8">Modelos disponíveis</Heading>
          {activeTemplates.length > 0 ? (
            <TemplateGrid>{activeTemplates.map((template) => <li key={template.id} className="min-w-0"><TemplateCard template={template} /></li>)}</TemplateGrid>
          ) : (
            <div className="rounded-lg border border-border bg-surface p-6 sm:p-8">
              <Heading level="h3">Novos modelos em preparação.</Heading>
              <p className="mt-4 max-w-2xl text-muted-foreground">Entre em contato para conversar sobre seu projeto.</p>
              <Link href="/contato" className={buttonStyles({ variant: "outline", className: "mt-6 w-full sm:w-auto" })}>Conversar sobre meu projeto</Link>
            </div>
          )}
        </Container>
      </Section>
      <AccountingSystemSection />
    </>
  );
}
