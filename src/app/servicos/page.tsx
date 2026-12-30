import type { Metadata } from "next";
import { ResponsiveMockup } from "@/components/visuals/ResponsiveMockup";
import { FeaturedSolutions } from "@/components/services/FeaturedSolutions";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Criação de Sites e Landing Pages | Serviços",
  description: "Desenvolvimento de sites profissionais, empresariais e landing pages para campanhas, com design responsivo e personalização.",
};

export default function ServicesPage() {
  return (
    <>
      <Section spacing="lg" aria-labelledby="services-title" className="bg-band">
        <Container className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div className="min-w-0 max-w-reading">
            <Badge onBand>NOSSOS SERVIÇOS</Badge>
            <Heading id="services-title" className="mt-6 text-balance">Soluções digitais para cada necessidade.</Heading>
            <p className="mt-6 text-foreground/75 sm:text-lg">Desenvolvemos sites modernos, responsivos e personalizados para profissionais e empresas que desejam fortalecer sua presença digital.</p>
          </div>
          <ResponsiveMockup />
        </Container>
      </Section>
      <FeaturedSolutions />
    </>
  );
}
