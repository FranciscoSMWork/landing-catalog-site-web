import { BellRing, ExternalLink, FileText, History, ReceiptText, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { IconBadge } from "@/components/ui/IconBadge";
import { Section } from "@/components/ui/Section";
import { accountingDemoUrl } from "@/data/links";

const title = "Sistema para Escritórios de Contabilidade | Maier Web";
const description = "Sistema para escritórios de contabilidade com cadastro de clientes, controle de impostos, envio de guias em PDF e lembretes por e-mail. Veja a demonstração.";
const url = "https://maierweb.com.br/servicos/escritorio-contabil/";
const screenAlt = "Tela de pagamentos do sistema, com impostos atrasados e a vencer de clientes fictícios.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    title,
    description,
    url,
    images: [{ url: "https://maierweb.com.br/images/sistemas/escritorio-contabil.webp", alt: screenAlt }],
  },
};

const features = [
  { icon: Users, title: "Clientes", text: "Pessoas físicas e jurídicas em um só cadastro, com impostos, lembretes e observações na mesma ficha." },
  { icon: ReceiptText, title: "Impostos", text: "Vencimento, valor e situação de cada imposto. O sistema separa o que está pago, atrasado ou a vencer." },
  { icon: FileText, title: "Guias em PDF", text: "O escritório anexa a guia emitida no site oficial e envia ao cliente por e-mail, sem sair do sistema." },
  { icon: BellRing, title: "Lembretes automáticos", text: "Escreva a mensagem uma vez e escolha a frequência. O e-mail sai sozinho na data marcada." },
  { icon: History, title: "Histórico de envios", text: "Consulte quais guias e lembretes foram enviados, para quem e quando." },
  { icon: ShieldCheck, title: "Acesso da equipe", text: "Cada pessoa entra com a própria senha, e o administrador decide quem tem acesso." },
];

const demoSteps = [
  "Abrir a ficha de um cliente e ver os impostos dele.",
  "Marcar um imposto como pago.",
  "Conferir o e-mail que o cliente receberia com a guia.",
  "Criar um lembrete e escolher a frequência.",
];

function Actions() {
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <a href={accountingDemoUrl} target="_blank" rel="noopener noreferrer" className={buttonStyles({ size: "lg" })}>
        Ver demonstração<ExternalLink strokeWidth={1.75} aria-hidden="true" focusable="false" className="size-4 shrink-0" /><span className="sr-only"> (abre em nova aba)</span>
      </a>
      <Link href="/contato?servico=contabilidade" className={buttonStyles({ variant: "outline", size: "lg" })}>Solicitar orçamento</Link>
    </div>
  );
}

export default function AccountingSystemPage() {
  return (
    <>
      <Section spacing="lg" aria-labelledby="system-title" className="bg-band">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <Badge onBand>SISTEMA</Badge>
            <Heading id="system-title" className="mt-6 text-balance">Sistema para escritórios de contabilidade</Heading>
            <p className="mt-6 text-foreground/75 sm:text-lg">Acompanhe os impostos de todos os clientes, envie as guias e programe lembretes, sem depender de planilhas e avisos manuais.</p>
            <Actions />
            <p className="mt-4 text-sm text-foreground/75">A demonstração abre no navegador, sem cadastro e com dados fictícios.</p>
          </div>
          <Image src="/images/sistemas/escritorio-contabil.webp" alt={screenAlt} width={1600} height={1000} unoptimized loading="eager" className="h-auto w-full min-w-0 rounded-xl border border-border shadow-sm" />
        </Container>
      </Section>
      <Section aria-labelledby="system-features-title">
        <Container>
          <Heading level="h2" id="system-features-title" className="text-balance">O que o sistema faz</Heading>
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon, title: name, text }) => (
              <li key={name} className="min-w-0">
                <Card className="h-full bg-surface">
                  <IconBadge icon={icon} className="mb-6" />
                  <Heading level="h3">{name}</Heading>
                  <p className="mt-4 text-sm text-muted-foreground">{text}</p>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section aria-labelledby="system-demo-title" className="bg-band">
        <Container className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <Heading level="h2" id="system-demo-title" className="text-balance">Experimente na demonstração</Heading>
            <p className="mt-6 max-w-xl text-foreground/75">Um tour guiado de cinco passos mostra o principal. Você também pode explorar por conta própria: nenhum e-mail é enviado, e o que for digitado some ao recarregar a página.</p>
            <ul className="mt-6 list-disc space-y-2 pl-5 text-foreground/75">
              {demoSteps.map((step) => <li key={step}>{step}</li>)}
            </ul>
          </div>
          <Card className="space-y-8 border-transparent">
            <div>
              <Heading level="h3">Adaptado ao seu escritório</Heading>
              <p className="mt-4 text-muted-foreground">As funcionalidades são definidas conforme o escopo contratado, de acordo com a rotina e o tamanho da equipe.</p>
            </div>
            <div>
              <Heading level="h3">Consulta à Receita Federal</Heading>
              <p className="mt-4 text-muted-foreground">Recurso opcional, mostrado como prévia na demonstração. O uso real depende de contratar o acesso aos dados oficiais.</p>
            </div>
          </Card>
        </Container>
      </Section>
      <Section spacing="lg" aria-labelledby="system-contact-title">
        <Container>
          <div className="max-w-reading">
            <Heading level="h2" id="system-contact-title">Quer um sistema assim no seu escritório?</Heading>
            <p className="mt-6 text-muted-foreground">Veja a demonstração ou conte como o escritório trabalha hoje para receber uma proposta.</p>
            <Actions />
          </div>
        </Container>
      </Section>
    </>
  );
}
