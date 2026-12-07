"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { isLoaded, onLoaded } from "@/lib/loader";
import EmailForm from "./EmailForm";

/**
 * Card layout mirrors the reference: positions are % of the stage so the fan
 * scales with the viewport. cx/cy = card centre, w = card width (% of stage width).
 */
const CARDS = [
  { src: "/img/card-lilac.webp", w: 862, h: 1367, cx: 15.5, cy: 74, width: 33, rot: -33, depth: 0.6, z: 1, alt: "Cartão buckme Essencial lilás" },
  { src: "/img/card-purple.webp", w: 863, h: 1373, cx: 85.5, cy: 74, width: 33, rot: 31, depth: 0.6, z: 1, alt: "Cartão buckme Neon roxo" },
  { src: "/img/card-premium.webp", w: 930, h: 1410, cx: 51, cy: 76, width: 40, rot: 5.5, depth: 1, z: 2, alt: "Cartão buckme Premium roxo escuro" },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { motion } = ctx.conditions as { motion: boolean };
          const cards = gsap.utils.toArray<HTMLElement>(".card-pos");

          // base rotations
          cards.forEach((c) => gsap.set(c, { rotation: Number(c.dataset.rot) }));
          if (!motion) return;

          /* ---------- intro timeline ---------- */
          const tl = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true });
          const waiting: gsap.core.Animation[] = [tl];
          tl.from(".hero-bg", { scale: 1.18, opacity: 0, duration: 2.2, ease: "power2.out" })
            .from(".hero-form", { opacity: 0, y: 30, scale: 0.96, duration: 1.2 }, 0.95)
            .from(".hero-glow", { opacity: 0, scale: 0.6, duration: 2 }, 0.6);

          // text: split after fonts load, re-split on resize (autoSplit)
          gsap.set([".hero-title", ".hero-sub"], { autoAlpha: 0 });
          let played = false;
          const title = SplitText.create(".hero-title", {
            type: "lines,words",
            mask: "lines",
            linesClass: "pb-[0.18em]",
            autoSplit: true,
            onSplit(self) {
              root.current!.querySelectorAll(".hero-accent .word, .hero-accent > div").forEach((w) => w.classList.add("text-gradient-lilac", "pb-[0.2em]", "-mb-[0.2em]"));
              gsap.set(".hero-title", { autoAlpha: 1 });
              if (played) return;
              const t = gsap.from(self.words, { yPercent: 115, rotate: 4, duration: 1.3, stagger: 0.06, ease: "expo.out", delay: 0.35, paused: !isLoaded() });
              waiting.push(t);
              return t;
            },
          });
          const sub = SplitText.create(".hero-sub", {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              gsap.set(".hero-sub", { autoAlpha: 1 });
              if (played) return;
              played = true;
              const t = gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: "expo.out", delay: 0.8, paused: !isLoaded() });
              waiting.push(t);
              return t;
            },
          });

          // cards fly in stacked from below and fan out into position
          const stage = root.current!.querySelector(".card-stage") as HTMLElement;
          tl.fromTo(
            cards,
            {
              x: (_i: number, el: HTMLElement) => {
                const s = stage.getBoundingClientRect();
                const r = el.getBoundingClientRect();
                return s.left + s.width / 2 - (r.left + r.width / 2);
              },
              y: 520,
              rotation: 0,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              opacity: 1,
              rotation: (_i: number, el: HTMLElement) => Number(el.dataset.rot),
              duration: 1.8,
              ease: "expo.out",
              stagger: { each: 0.08, from: "end" },
            },
            0.7,
          );

          // everything above plays once the preloader lifts
          const offLoaded = onLoaded(() => waiting.forEach((a) => a.play()));

          /* ---------- idle float (cards keep their pose, just breathe) ---------- */
          gsap.utils.toArray<HTMLElement>(".card-float").forEach((el, i) => {
            gsap.to(el, {
              y: i === 2 ? -16 : -11,
              rotation: i === 0 ? -1.4 : i === 1 ? 1.4 : -0.8,
              duration: 3.2 + i * 0.6,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              delay: 2.2 + i * 0.25,
            });
          });

          /* ---------- pointer parallax / 3D tilt ---------- */
          const tilts = gsap.utils.toArray<HTMLElement>(".card-tilt").map((el) => {
            const depth = Number(el.dataset.depth);
            return {
              depth,
              rx: gsap.quickTo(el, "rotationX", { duration: 0.9, ease: "power3.out" }),
              ry: gsap.quickTo(el, "rotationY", { duration: 0.9, ease: "power3.out" }),
              x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
              y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" }),
            };
          });
          const glow = gsap.quickTo(".hero-glow", "x", { duration: 1.6, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            const nx = (e.clientX / window.innerWidth) * 2 - 1;
            const ny = (e.clientY / window.innerHeight) * 2 - 1;
            tilts.forEach((t) => {
              t.ry(nx * 14 * t.depth);
              t.rx(-ny * 9 * t.depth);
              t.x(nx * 26 * t.depth);
              t.y(ny * 14 * t.depth);
            });
            glow(nx * 60);
          };
          window.addEventListener("pointermove", onMove);

          /* ---------- scroll: parallax out ---------- */
          const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
          gsap.to(".hero-bg", { yPercent: 18, scale: 1.08, ease: "none", scrollTrigger: st });
          gsap.to(".hero-copy", { y: -140, opacity: 0, ease: "none", scrollTrigger: { ...st, end: "60% top" } });
          gsap.to(".card-scroll-0", { x: -160, y: -40, rotation: -14, ease: "none", scrollTrigger: st });
          gsap.to(".card-scroll-1", { x: 160, y: -40, rotation: 14, ease: "none", scrollTrigger: st });
          gsap.to(".card-scroll-2", { y: -260, scale: 1.08, ease: "none", scrollTrigger: st });

          return () => {
            offLoaded();
            window.removeEventListener("pointermove", onMove);
            title.revert();
            sub.revert();
          };
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      className="grain relative isolate flex h-[100svh] min-h-[560px] flex-col items-center overflow-hidden bg-[#3a1478]"
    >
      {/* background */}
      <div className="hero-bg absolute inset-0 -z-10 will-change-transform">
        <Image src="/img/bg.webp" alt="" fill priority sizes="100vw" className="object-cover object-center" />
      </div>
      <div className="hero-glow pointer-events-none absolute bottom-[-10%] left-1/2 -z-10 h-[70vh] w-[80vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(190,120,255,0.45),transparent)] blur-2xl" />

      {/* copy */}
      <div className="hero-copy relative z-10 flex w-full flex-col items-center px-5 pt-[clamp(88px,13.5vh,150px)] text-center">

        <h1 className="hero-title max-w-[1100px] text-[clamp(2.1rem,min(6.1vw,8.1vh),5.6rem)] font-bold leading-[0.96] tracking-[-0.035em] text-cream sm:leading-[0.88]">
          <span className="block text-balance">Vice City não espera.</span>{" "}
          <span className="block text-balance">
            O seu banco <span className="hero-accent whitespace-nowrap text-gradient-lilac">também não.</span>
          </span>
        </h1>

        <p className="hero-sub mt-5 max-w-[min(700px,92vw,100vh)] text-[16px] font-medium leading-[1.6] sm:mt-[clamp(8px,2.2vh,26px)] sm:text-[clamp(0.95rem,min(1.55vw,2.05vh),1.4rem)] sm:leading-[1.45] text-[#d9c8ee]">
          O banco feito para Vice City do jeito que ela é: rápida, barulhenta e sem fila. Zero tarifa, cartão na hora e um gerente que não faz perguntas.
        </p>

        <div className="hero-form mt-8 flex sm:mt-[clamp(16px,4.2vh,46px)] w-full justify-center">
          <EmailForm
            id="hero-email"
            label="Abrir minha conta"
          />
        </div>
      </div>

      {/* card fan */}
      <div className="relative z-[5] min-h-0 w-full flex-1">
      <div className="card-stage absolute left-1/2 top-[clamp(32px,8vh,96px)] aspect-[1010/470] w-[min(150vw,95svh)] -translate-x-1/2 sm:w-[min(1010px,96vw,86svh)] [perspective:1400px]">
        {CARDS.map((c, i) => (
          <div
            key={c.src}
            className={`card-scroll-${i} absolute -translate-x-1/2 -translate-y-1/2 will-change-transform`}
            style={{ left: `${c.cx}%`, top: `${c.cy}%`, width: `${c.width}%`, zIndex: c.z }}
          >
            <div className="card-pos" data-rot={c.rot}>
              <div className="card-float">
                <div className="card-tilt relative [transform-style:preserve-3d]" data-depth={c.depth}>
                  <Image
                    src={c.src}
                    alt={c.alt}
                    width={c.w}
                    height={c.h}
                    priority
                    sizes="(max-width: 768px) 45vw, 420px"
                    className="h-auto w-full drop-shadow-[0_40px_60px_rgba(15,0,40,0.55)] select-none"
                    draggable={false}
                  />
                  <div
                    className="card-sheen"
                    style={{ ["--sheen-delay" as string]: `${2.6 + i * 0.7}s`, ["--sheen-dur" as string]: `${5 + i}s` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      </div>

      {/* fade into next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-[24vh] bg-gradient-to-b from-transparent via-[#0d0618]/55 to-[#0d0618]" />
    </section>
  );
}
