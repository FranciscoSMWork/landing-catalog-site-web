"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Children, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

import styles from "./Home.module.css";

const SLIDE_TIME = 7000;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(reducedMotionQuery);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

/** Faixa com rolagem nativa: arrastar no celular funciona sem biblioteca, e sem JavaScript os slides continuam acessíveis. */
export function HeroCarousel({ children, labels }: { children: ReactNode; labels: string[] }) {
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  // Enquanto o visitante não escolhe, a troca automática respeita a preferência do sistema.
  const [choice, setChoice] = useState<"play" | "pause">();
  // Mouse, toque ou foco sobre os slides seguram a troca, para não atrapalhar a leitura.
  const [held, setHeld] = useState(false);
  const playing = choice ? choice === "play" : !reducedMotion;

  function goTo(index: number) {
    const element = track.current;
    if (!element) return;
    const target = (index + slides.length) % slides.length;
    element.scrollTo({ left: target * element.clientWidth, behavior: reducedMotion ? "auto" : "smooth" });
  }

  useEffect(() => {
    if (!playing || held) return;
    const timer = window.setInterval(() => {
      const element = track.current;
      if (!element || document.hidden) return;
      const next = (active + 1) % slides.length;
      element.scrollTo({ left: next * element.clientWidth, behavior: reducedMotion ? "auto" : "smooth" });
    }, SLIDE_TIME);
    return () => window.clearInterval(timer);
  }, [active, held, playing, reducedMotion, slides.length]);

  function handleScroll() {
    const element = track.current;
    if (element) setActive(Math.round(element.scrollLeft / element.clientWidth));
  }

  return (
    <div role="region" aria-roledescription="carrossel" aria-label="Destaques" className={styles.carousel}>
      <div
        ref={track}
        className={styles.track}
        onScroll={handleScroll}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {slides.map((slide, index) => (
          <div key={labels[index]} role="group" aria-roledescription="slide" aria-label={`${index + 1} de ${slides.length}: ${labels[index]}`} className={styles.slide}>
            {slide}
          </div>
        ))}
      </div>
      <div className={styles.controls}>
        <Container className="flex items-center gap-1">
          <button type="button" aria-label="Destaque anterior" onClick={() => goTo(active - 1)} className={cn(styles.control, "-ml-3")}>
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          {slides.map((_, index) => (
            <button key={labels[index]} type="button" aria-label={`Mostrar: ${labels[index]}`} aria-current={index === active ? "true" : undefined} onClick={() => goTo(index)} className={cn(styles.control, styles.dot)}>
              <span />
            </button>
          ))}
          <button type="button" aria-label="Próximo destaque" onClick={() => goTo(active + 1)} className={styles.control}>
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
          <button type="button" aria-label={playing ? "Pausar a troca automática" : "Retomar a troca automática"} onClick={() => setChoice(playing ? "pause" : "play")} className={styles.control}>
            {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
          </button>
        </Container>
      </div>
    </div>
  );
}
