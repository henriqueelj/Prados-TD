import { useEffect } from "react";

const SEEDS = [11, 23, 37, 52];
const STEP_MS = 110; // ~9 quadros por segundo, em passos discretos

/**
 * "Boiling" das ilustrações sketch: um único filtro SVG compartilhado (feTurbulence +
 * feDisplacementMap, deslocamento de ~1 px) com a semente trocando em passos discretos. Um só timer
 * serve todas as ilustrações e roda apenas enquanto alguma delas está na tela e a aba está visível.
 * Com prefers-reduced-motion as ilustrações ficam estáticas.
 */
export function SketchBoil() {
  // Flutuar contínuo (ex.: ilustração do hero): marca `is-floating` só enquanto o elemento está na tela;
  // o CSS pausa a animação fora dela. Sem movimento quando o usuário prefere menos animação.
  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-float]"));
    if (!reduce || targets.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle("is-floating", entry.isIntersecting && !reduce.matches);
      }
    });
    targets.forEach((el) => observer.observe(el));
    const onChange = () => {
      if (reduce.matches) targets.forEach((el) => el.classList.remove("is-floating"));
    };
    reduce.addEventListener?.("change", onChange);
    return () => {
      observer.disconnect();
      reduce.removeEventListener?.("change", onChange);
      targets.forEach((el) => el.classList.remove("is-floating"));
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const turbulence = document.getElementById("sketch-boil-turbulence");
    if (!reduce || !turbulence) return;

    const targets = Array.from(document.querySelectorAll<HTMLElement>(".illustration img"));
    const visible = new Set<Element>();
    let timer: number | undefined;
    let step = 0;

    const tick = () => {
      step = (step + 1) % SEEDS.length;
      turbulence.setAttribute("seed", String(SEEDS[step]));
    };
    const sync = () => {
      const run = !reduce.matches && !document.hidden && visible.size > 0;
      if (run && timer === undefined) timer = window.setInterval(tick, STEP_MS);
      if (!run && timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting && !reduce.matches) {
            visible.add(el);
            el.classList.add("is-boiling");
          } else {
            visible.delete(el);
            el.classList.remove("is-boiling");
          }
        }
        sync();
      },
      { rootMargin: "80px" },
    );
    targets.forEach((el) => observer.observe(el));

    const onChange = () => {
      if (reduce.matches) {
        visible.clear();
        targets.forEach((el) => el.classList.remove("is-boiling"));
      }
      sync();
    };
    reduce.addEventListener?.("change", onChange);
    document.addEventListener("visibilitychange", sync);

    return () => {
      observer.disconnect();
      if (timer !== undefined) window.clearInterval(timer);
      reduce.removeEventListener?.("change", onChange);
      document.removeEventListener("visibilitychange", sync);
      targets.forEach((el) => el.classList.remove("is-boiling"));
    };
  }, []);

  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="sketch-boil-defs">
      <filter
        id="sketch-boil"
        x="-5%"
        y="-5%"
        width="110%"
        height="110%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          id="sketch-boil-turbulence"
          type="fractalNoise"
          baseFrequency="0.018"
          numOctaves="2"
          seed={SEEDS[0]}
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale="2.5"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  );
}
