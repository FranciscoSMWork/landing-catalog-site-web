// Ilustração 3D própria; as telas mostram uma página fictícia, não um projeto entregue.
// No celular usa um recorte abaixo do texto; a partir de 1024 px, a cena ocupa o fundo.
export function HeroVisual({ className }: { className?: string }) {
  return (
    <picture className={className}>
      <source media="(min-width: 64rem)" srcSet="/images/home/hero-desk.webp" width={3840} height={1230} />
      <img
        src="/images/home/hero-desk-mobile.webp"
        alt="Ilustração de uma mesa com um notebook e um celular mostrando a mesma landing page."
        width={1280}
        height={800}
        fetchPriority="high"
        decoding="async"
      />
    </picture>
  );
}
