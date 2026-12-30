import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/Button";
import { LogoMark } from "@/components/layout/LogoMark";
import { aboutMeUrl } from "@/data/links";

const linkClass = "inline-flex min-h-11 items-center text-sm text-primary-foreground/85 transition-colors hover:text-primary-foreground hover:underline focus-visible:outline-primary-foreground";

export function Header() {
  return (
    <header className="bg-primary text-primary-foreground">
      <Container className="flex flex-col gap-2 py-4 md:min-h-20 md:flex-row md:items-center md:justify-between md:gap-8 md:py-0">
        <Link href="/" className="inline-flex min-h-11 w-fit items-center gap-3 text-lg font-semibold tracking-tight focus-visible:outline-primary-foreground">
          <LogoMark className="h-5 w-auto shrink-0" />
          Maier Web
        </Link>
        <nav aria-label="Navegação principal" className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Link href="/" className={linkClass}>Início</Link>
          <Link href="/servicos" className={linkClass}>Serviços</Link>
          <Link href="/como-funciona" className={linkClass}>Como funciona</Link>
          <Link href="/contato" className={linkClass}>Contato</Link>
          <a href={aboutMeUrl} target="_blank" rel="noopener noreferrer" className={buttonStyles({ variant: "inverse-outline", size: "sm" })}>
            Sobre mim<span className="sr-only"> (abre em nova aba)</span>
          </a>
        </nav>
      </Container>
    </header>
  );
}
