import { ArrowRight, Calculator, LayoutTemplate } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { IconBadge } from "@/components/ui/IconBadge";
import { Section } from "@/components/ui/Section";
import { accountingSystemPath } from "@/data/links";

const solutions = [
  {
    href: accountingSystemPath,
    icon: Calculator,
    title: "Sistema para escritórios de contabilidade",
    description: "Um sistema para o escritório acompanhar os impostos de cada cliente, enviar guias e programar lembretes.",
    features: ["Cadastro de clientes.", "Controle de impostos pagos, atrasados e a vencer.", "Guias em PDF e lembretes por e-mail."],
    action: "Conhecer o sistema",
  },
  {
    href: "/modelos",
    icon: LayoutTemplate,
    title: "Modelos de landing page",
    description: "Estruturas prontas para personalizar com os textos, as imagens e as cores da sua marca.",
    features: ["Cinco modelos com estilos diferentes.", "Demonstração de cada um deles.", "Layout responsivo."],
    action: "Ver os modelos",
  },
];

export function FeaturedSolutions() {
  return (
    <Section aria-labelledby="solutions-title" className="border-b border-border">
      <Container>
        <div className="max-w-reading">
          <Heading level="h2" id="solutions-title" className="text-balance">Soluções para ver funcionando.</Heading>
          <p className="mt-6 text-muted-foreground">Experimente as demonstrações antes de pedir seu orçamento.</p>
        </div>
        <ul className="mt-10 grid gap-6 lg:grid-cols-2">
          {solutions.map(({ href, icon, title, description, features, action }) => (
            <li key={href} className="min-w-0">
              <Card href={href} className="flex h-full flex-col bg-surface">
                <IconBadge icon={icon} className="mb-6 bg-primary text-primary-foreground" />
                <Heading level="h3">{title}</Heading>
                <p className="mt-4 text-muted-foreground">{description}</p>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground marker:text-muted-foreground">
                  {features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
                <span className="mt-auto inline-flex items-center gap-2 pt-8 font-medium text-primary underline underline-offset-4">
                  {action}<ArrowRight strokeWidth={1.75} aria-hidden="true" focusable="false" className="size-4 shrink-0" />
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
