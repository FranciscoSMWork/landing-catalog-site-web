import { ExternalLink } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { templateCategoryLabels } from "@/lib/templates";
import type { Template } from "@/types/template";

export function TemplateCard({ template }: { template: Template }) {
  return (
    <Card className="flex h-full flex-col transition-[border-color,box-shadow] duration-200 hover:border-primary hover:shadow-sm">
      <div className="relative mb-6 shrink-0 aspect-[4/3] overflow-hidden rounded-md bg-surface">
        <Image src={template.thumbnail} alt={`Composição demonstrativa do ${template.name}`} fill unoptimized sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" className="object-contain" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge>{templateCategoryLabels[template.category]}</Badge>
        {template.active && <Badge bordered>Disponível</Badge>}
      </div>
      <Heading level="h3" className="mt-4">{template.name}</Heading>
      <p className="mt-4 flex-1 text-sm text-muted-foreground">{template.description}</p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        {template.features.slice(0, 3).map((feature) => <li key={feature}>{feature}</li>)}
      </ul>
      {template.demoUrl && (
        <a href={template.demoUrl} target="_blank" rel="noopener noreferrer" className={buttonStyles({ variant: "primary", className: "mt-6 w-full" })}>
          Ver demonstração<ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" focusable="false" className="shrink-0" /><span className="sr-only">: {template.name} (abre em nova aba)</span>
        </a>
      )}
    </Card>
  );
}
