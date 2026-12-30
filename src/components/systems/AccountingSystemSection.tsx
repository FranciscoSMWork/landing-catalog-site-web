import { ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { accountingDemoUrl } from "@/data/links";

const features = [
  "Cadastro de clientes com impostos e lembretes na mesma ficha.",
  "Controle do que está pago, atrasado ou a vencer.",
  "Guias em PDF enviadas ao cliente por e-mail.",
  "Lembretes automáticos na data escolhida.",
];

export function AccountingSystemSection() {
  return (
    <Section id="sistemas" aria-labelledby="systems-title" className="bg-band">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <Badge onBand>SISTEMAS</Badge>
          <Heading level="h2" id="systems-title" className="mt-6 text-balance">Sistema para escritórios de contabilidade</Heading>
          <p className="mt-6 text-foreground/75">Além de sites, desenvolvemos sistemas. Experimente este direto no navegador, sem cadastro, com um tour guiado.</p>
          <ul className="mt-6 list-disc space-y-2 pl-5 text-foreground/75">
            {features.map((feature) => <li key={feature}>{feature}</li>)}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={accountingDemoUrl} target="_blank" rel="noopener noreferrer" className={buttonStyles({ size: "lg" })}>
              Experimentar o sistema<ExternalLink strokeWidth={1.75} aria-hidden="true" focusable="false" className="size-4 shrink-0" /><span className="sr-only"> (abre em nova aba)</span>
            </a>
            <Link href="/contato" className={buttonStyles({ variant: "outline", size: "lg" })}>Solicitar orçamento</Link>
          </div>
          <p className="mt-4 text-sm text-foreground/75">Os clientes e valores da demonstração são fictícios.</p>
        </div>
        <Image src="/images/sistemas/escritorio-contabil.webp" alt="Tela de pagamentos do sistema, com impostos atrasados e a vencer de clientes fictícios." width={1600} height={1000} unoptimized className="h-auto w-full min-w-0 rounded-xl border border-border shadow-sm" />
      </Container>
    </Section>
  );
}
