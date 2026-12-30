import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { accountingSystemPath } from "@/data/links";
import { cn } from "@/lib/utils";

import styles from "./Home.module.css";

export function AccountingHeroSlide() {
  return (
    <section aria-labelledby="accounting-hero-title" className={styles.hero}>
      <Container className={cn(styles.heroContent, styles.systemContent)}>
        <div className={styles.heroText}>
          <p className="text-sm font-medium text-primary-foreground/80">Sistema para escritórios de contabilidade</p>
          <Heading level="h2" id="accounting-hero-title" className={cn(styles.heroTitle, "text-balance")}>
            Clientes, impostos e lembretes em um só lugar.
          </Heading>
          <p className="mt-6 text-base text-primary-foreground/80 sm:text-lg">
            Veja o que está atrasado, envie as guias por e-mail e deixe
            os lembretes dos clientes por conta do sistema.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={accountingSystemPath} className={buttonStyles({ variant: "inverse", size: "lg" })}>
              Conhecer o sistema
            </Link>
          </div>
        </div>
        {/* O botão ao lado já leva ao mesmo destino por teclado e leitor de tela. */}
        <Link href={accountingSystemPath} tabIndex={-1} aria-hidden="true" className={styles.systemVisual}>
          <Image src="/images/sistemas/escritorio-contabil.webp" alt="" width={1600} height={1000} unoptimized loading="eager" fetchPriority="low" className={styles.systemScreen} />
          <Image src="/images/sistemas/escritorio-contabil-celular.webp" alt="" width={585} height={1200} unoptimized loading="eager" fetchPriority="low" className={styles.systemPhone} />
        </Link>
      </Container>
    </section>
  );
}
