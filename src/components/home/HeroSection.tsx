import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";

import { HeroVisual } from "./HeroVisual";
import styles from "./Home.module.css";

export function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <Container className={styles.heroContent}>
        <div className={styles.heroText}>
          <p className="text-sm font-medium text-primary-foreground/80">Desenvolvimento web profissional</p>
          <Heading id="hero-title" className={styles.heroTitle}>
            Sites modernos. Simples, rápidos <span className="lg:block">e profissionais.</span>
          </Heading>
          <p className="mt-6 text-base text-primary-foreground/80 sm:text-lg">
            Desenvolvemos sites e landing pages para profissionais e empresas
            que buscam uma presença digital moderna, funcional e de qualidade.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/servicos" className={buttonStyles({ variant: "inverse", size: "lg" })}>
              Conhecer serviços
            </Link>
            <Link href="/contato" className={buttonStyles({ variant: "inverse-outline", size: "lg" })}>
              Solicitar orçamento
            </Link>
          </div>
        </div>
      </Container>
      <HeroVisual className={styles.heroVisual} />
    </section>
  );
}
