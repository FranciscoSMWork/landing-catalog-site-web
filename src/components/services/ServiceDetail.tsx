import { Building2, Monitor, PanelsTopLeft } from "lucide-react";
import { IconBadge } from "@/components/ui/IconBadge";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

type ServiceDetailProps = {
  slug: "profissionais" | "empresas" | "campanhas";
  title: string;
  description: string;
  audienceTitle: string;
  audience: string[];
  features: string[];
  /** Alterna a faixa de fundo e o lado do card, para separar serviços em sequência. */
  tone?: "band" | "plain";
};

const serviceIcons = { profissionais: Monitor, empresas: Building2, campanhas: PanelsTopLeft };

export function ServiceDetail({ slug, title, description, audienceTitle, audience, features, tone = "plain" }: ServiceDetailProps) {
  const band = tone === "band";
  const supportText = band ? "text-foreground/75" : "text-muted-foreground";
  return (
    <Section aria-labelledby={`service-${slug}`} className={band ? "bg-band" : undefined}>
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <IconBadge icon={serviceIcons[slug]} className="mb-6 bg-primary text-primary-foreground" />
            <Heading level="h2" id={`service-${slug}`} className="text-balance">{title}</Heading>
            <p className={cn("mt-6 max-w-xl", supportText)}>{description}</p>
            <Link href={`/contato?servico=${slug}`} className={buttonStyles({ className: "mt-8 w-full sm:w-auto" })}>
              Solicitar orçamento
            </Link>
          </div>
          <Card className={cn("space-y-8", band ? "border-transparent" : "bg-surface lg:order-first")}>
            <div>
              <Heading level="h3">{audienceTitle}</Heading>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground marker:text-muted-foreground">
                {audience.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div>
              <Heading level="h3">Possíveis funcionalidades</Heading>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground marker:text-muted-foreground">
                {features.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="mt-4 text-sm text-muted-foreground">As funcionalidades são definidas conforme o escopo contratado.</p>
            </div>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
