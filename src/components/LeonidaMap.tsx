"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { DOTS, GRID } from "@/data/leonida-dots";

/** Map space is the 1363x1901 silhouette; x/y are % of it. */
const ASPECT = 1363 / 1901;
const ROWS = GRID.cols / ASPECT; // exact row count of the source grid
const ORIGIN = { x: 66.4, y: 54.6 }; // Vice City

const CITIES = [
  { name: "Vice City", x: 66.4, y: 54.6, side: "r", main: true },
  { name: "Vice Beach", x: 88.4, y: 50.6, side: "l" },
  { name: "Hamlet", x: 56.6, y: 72.4, side: "l" },
  { name: "Ambrosia", x: 55.4, y: 38, side: "r" },
  { name: "Port Gellhorn", x: 29, y: 39.6, side: "l" },
  { name: "Key Lento", x: 54.8, y: 88.2, side: "r" },
  { name: "Bonanza", x: 47.8, y: 15.6, side: "r" },
] as const;

const COUNTIES = [
  { name: "Vice-Dale", at: "Vice City" },
  { name: "Mariana", at: "Hamlet" },
  { name: "Leonard", at: "Ambrosia" },
  { name: "Kelly", at: "Port Gellhorn" },
  { name: "Keys", at: "Key Lento" },
  { name: "Lummox", at: "Bonanza" },
] as const;

/** distance in grid cells from Vice City, for a point given in % */
const distOf = (x: number, y: number) =>
  Math.hypot(((x - ORIGIN.x) / 100) * GRID.cols, ((y - ORIGIN.y) / 100) * ROWS);

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const DOT_DATA = DOTS.map(([c, r]) => {
  const x = ((c + 0.5) / GRID.cols) * 100;
  const y = ((r + 0.5) / ROWS) * 100;
  // a little noise keeps the wave front organic instead of a perfect circle
  return { x, y, d: distOf(x, y) + hash(c, r) * 3.2 };
});
const MAX_D = Math.max(...DOT_DATA.map((p) => p.d));
const BAND = 4.5;
const CITY_D = Object.fromEntries(CITIES.map((c) => [c.name, distOf(c.x, c.y) + 1.5]));

export default function LeonidaMap() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const cv = canvas.current!;
      const ctx = cv.getContext("2d")!;
      const state = { p: 0 };
      const cityEls = gsap.utils.toArray<HTMLElement>(".lm-city", root.current);
      const countyEls = gsap.utils.toArray<HTMLElement>(".lm-county", root.current);

      let w = 0;
      let h = 0;
      const resize = () => {
        const box = cv.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = box.width;
        h = box.height;
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
      };

      const draw = () => {
        if (!w) return;
        const R = state.p * (MAX_D + BAND);
        const cell = w / GRID.cols;
        const rad = cell * 0.3;
        ctx.clearRect(0, 0, w, h);

        for (const pt of DOT_DATA) {
          const ahead = pt.d - R; // > 0 not reached yet
          let fill: string;
          let r = rad;
          if (ahead > 0) {
            fill = "rgba(246,238,240,0.11)";
          } else if (ahead > -BAND) {
            const t = 1 + ahead / BAND; // 1 at the front, 0 at the back of the band
            fill = `rgba(${Math.round(196 + 50 * t)},${Math.round(160 + 78 * t)},255,1)`;
            r = rad * (1 + 0.45 * t);
          } else {
            fill = "rgba(164,99,255,0.85)";
          }
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc((pt.x / 100) * w, (pt.y / 100) * h, r, 0, Math.PI * 2);
          ctx.fill();
        }

        cityEls.forEach((el) => el.classList.toggle("is-on", R >= CITY_D[el.dataset.city!]));
        countyEls.forEach((el) => el.classList.toggle("is-on", R >= CITY_D[el.dataset.at!]));
      };

      const ro = new ResizeObserver(resize);
      ro.observe(cv);

      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (mctx) => {
          const { desktop, reduce } = mctx.conditions as { desktop: boolean; reduce: boolean };
          if (reduce) {
            state.p = 1;
            draw();
            return;
          }

          const title = SplitText.create(".lm-title", { type: "lines,words", mask: "lines", linesClass: "pb-[0.1em]" });
          // keep the accent colour on the split words
          title.words.forEach((w) => {
            if ((w as HTMLElement).closest(".lm-accent") || w.textContent?.includes("Leonida")) (w as HTMLElement).classList.add("text-lilac");
          });
          gsap
            .timeline({ scrollTrigger: { trigger: root.current, start: "top 65%" } })
            .from(title.words, { yPercent: 110, duration: 1.2, stagger: 0.05, ease: "expo.out" })
            .from(".lm-lede, .lm-counties, .lm-cta", { y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out" }, 0.25);

          state.p = 0;
          draw();
          gsap
            .timeline({
              scrollTrigger: desktop
                ? { trigger: ".lm-pin", start: "top top", end: "+=160%", pin: true, scrub: 0.8 }
                : { trigger: ".lm-stage", start: "top 85%", end: "bottom 60%", scrub: 0.8 },
            })
            .fromTo(".lm-stage", { scale: 1.06 }, { scale: 1, duration: 1, ease: "none" }, 0)
            .to(state, { p: 1, duration: 0.85, ease: "power1.inOut", onUpdate: draw }, 0.05);

          return () => title.revert();
        },
      );

      return () => ro.disconnect();
    },
    { scope: root },
  );

  return (
    <section id="leonida" ref={root} className="relative bg-ink">
      <div className="lm-pin relative overflow-hidden lg:h-screen">
        <div className="relative mx-auto grid max-w-[1320px] items-center gap-14 px-6 py-[clamp(96px,14vh,150px)] sm:px-10 lg:h-full lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10 lg:py-0">
          {/* copy */}
          <div className="relative z-10 max-w-[520px] max-lg:mx-auto max-lg:text-center">
            <h2 className="lm-title text-balance text-[clamp(2.4rem,min(4.6vw,8.4vh),4.8rem)] font-semibold leading-[1] tracking-[-0.035em] text-cream">
              Disponível em todo o estado de <span className="lm-accent text-lilac">Leonida.</span>
            </h2>
            <p className="lm-lede mt-[clamp(16px,2.8vh,28px)] max-w-[40ch] max-lg:mx-auto text-[17px] leading-[1.6] text-cream/60">
              Começou em Vice City e hoje chega a cada canto do estado. Cartão, Pix e saque sem tarifa, das praias de
              Vice Beach às ilhas de Key Lento.
            </p>

            <ul className="lm-counties mt-[clamp(28px,5.5vh,52px)] flex flex-wrap max-lg:justify-center gap-x-5 gap-y-1 text-[clamp(1.35rem,min(2.2vw,3.9vh),2rem)] font-semibold leading-[1.25] tracking-[-0.03em]">
              {COUNTIES.map((c) => (
                <li key={c.name} data-at={c.at} className="lm-county text-cream/[0.16] transition-colors duration-500 [&.is-on]:text-cream">
                  {c.name}
                </li>
              ))}
            </ul>

            <a
              href="#abrir"
              className="lm-cta group mt-[clamp(28px,5.5vh,52px)] inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 text-[14.5px] font-semibold text-ink transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-white"
            >
              Abrir minha conta
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="transition-transform duration-300 group-hover:translate-x-0.5">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>

          {/* dot map */}
          <div
            className="lm-stage relative mx-auto aspect-[1363/1901] w-[min(100%,440px)] lg:mx-0 lg:h-[min(88vh,860px)] lg:w-auto"
            role="img"
            aria-label="Mapa de Leonida mostrando a cobertura da buckme em todo o estado"
          >
            <div className="pointer-events-none absolute left-[66%] top-[55%] h-[70%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(124,58,237,0.22),transparent)] blur-2xl" />
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" />

            {CITIES.map((c) => (
              <div
                key={c.name}
                data-city={c.name}
                className="lm-city group/city absolute opacity-0 transition-opacity duration-500 [&.is-on]:opacity-100"
                style={{ left: `${c.x}%`, top: `${c.y}%` }}
              >
                <span className="absolute -translate-x-1/2 -translate-y-1/2">
                  {"main" in c && <span className="map-pulse absolute inset-0 rounded-full bg-cream" />}
                  <span className={`relative block rounded-full bg-cream ring-4 ring-ink ${"main" in c ? "h-3 w-3" : "h-2 w-2"}`} />
                </span>
                <span
                  className={`absolute top-0 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink/80 px-2.5 py-1 font-semibold tracking-[-0.01em] text-cream backdrop-blur-sm ${c.side === "r" ? "left-3" : "right-3"} ${"main" in c ? "text-[14px]" : "text-[12px] text-cream/85"}`}
                >
                  {c.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
