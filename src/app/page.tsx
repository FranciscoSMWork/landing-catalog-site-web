import type { Metadata } from "next";
import { AccountingHeroSlide } from "@/components/home/AccountingHeroSlide";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { HeroSection } from "@/components/home/HeroSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { BenefitsSection } from "@/components/home/BenefitsSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { ContactCTASection } from "@/components/home/ContactCTASection";

export const metadata: Metadata = {
  title: "Desenvolvimento de Sites e Landing Pages | Maier Web",
  description: "Criação de sites profissionais, páginas empresariais e landing pages para campanhas. Desenvolvimento moderno, responsivo e personalizado.",
};

export default function Page() {
  return (
    <>
      <HeroCarousel labels={["Sites e landing pages", "Sistema para escritórios de contabilidade"]}>
        <HeroSection />
        <AccountingHeroSlide />
      </HeroCarousel>
      <ServicesSection />
      <BenefitsSection />
      <ProcessSection />
      <ContactCTASection />
    </>
  );
}
