import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { LogoMark } from "@/components/layout/LogoMark";
import { contact, contactLinks } from "@/data/contact";
import { aboutMeUrl, clientAreaUrl } from "@/data/links";

const linkClass = "inline-flex min-h-11 items-center transition-colors hover:text-primary hover:underline";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-surface text-sm text-muted-foreground">
      <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between md:gap-8 md:py-12">
        <div>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 font-medium text-foreground transition-colors hover:text-primary">
            <LogoMark className="h-4 w-auto shrink-0" />
            Maier Web
          </Link>
          <p className="text-xs">© {year} Maier Web.</p>
          <div className="mt-2 flex flex-wrap gap-x-5">
            <a href={contactLinks.email} className={linkClass}>{contact.email}</a>
            <a href={contactLinks.whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp {contact.phoneDisplay}</a>
          </div>
        </div>
        <nav aria-label="Links institucionais" className="flex flex-wrap gap-x-5 gap-y-1">
          <Link href="/servicos" className={linkClass}>Serviços</Link>
          <Link href="/como-funciona" className={linkClass}>Como funciona</Link>
          <Link href="/contato" className={linkClass}>Contato</Link>
          <a href={aboutMeUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>Sobre mim<span className="sr-only"> (abre em nova aba)</span></a>
          <a href={clientAreaUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>Área do cliente<span className="sr-only"> (abre em nova aba)</span></a>
        </nav>
      </Container>
    </footer>
  );
}
