import { Mail, MessageCircle, Phone } from "lucide-react";
import { contact, contactLinks } from "@/data/contact";

const itemClass = "flex min-h-14 items-center gap-3 rounded-lg border border-border bg-background p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring";

export function ContactChannels() {
  return (
    <ul aria-label="Contatos diretos" className="grid gap-3 sm:grid-cols-3">
      <li>
        <a href={contactLinks.whatsapp} target="_blank" rel="noopener noreferrer" className={itemClass}>
          <MessageCircle aria-hidden="true" className="size-5 shrink-0 text-primary" />
          <span className="min-w-0"><span className="block text-sm font-medium">WhatsApp</span><span className="block text-sm text-muted-foreground">{contact.phoneDisplay}</span></span>
        </a>
      </li>
      <li>
        <a href={contactLinks.email} className={itemClass}>
          <Mail aria-hidden="true" className="size-5 shrink-0 text-primary" />
          <span className="min-w-0"><span className="block text-sm font-medium">E-mail</span><span className="block break-all text-sm text-muted-foreground">{contact.email}</span></span>
        </a>
      </li>
      <li>
        <a href={contactLinks.phone} className={itemClass}>
          <Phone aria-hidden="true" className="size-5 shrink-0 text-primary" />
          <span className="min-w-0"><span className="block text-sm font-medium">Telefone</span><span className="block text-sm text-muted-foreground">{contact.phoneDisplay}</span></span>
        </a>
      </li>
    </ul>
  );
}
