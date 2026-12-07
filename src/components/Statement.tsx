"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

/** react-bits "ScrollReveal": words light up (opacity + blur) as you scroll. */
export default function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const split = SplitText.create(".stmt-text", { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.12, filter: "blur(6px)", y: 8 },
        {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          ease: "none",
          stagger: 0.05,
          scrollTrigger: { trigger: ".stmt-text", start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );

      gsap.from(".stmt-label", {
        opacity: 0,
        x: -30,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });

      gsap.to(".stmt-orb", {
        yPercent: -40,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
      });

      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section id="manifesto" ref={root} className="relative overflow-hidden bg-ink px-6 pb-36 pt-48 sm:px-10">
      <div className="stmt-orb pointer-events-none absolute -right-40 top-20 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(124,58,237,0.35),transparent)] blur-3xl" />
      <div className="mx-auto max-w-[1240px]">
        <p className="stmt-label mb-10 flex items-center gap-3 max-lg:justify-center text-[13px] font-semibold uppercase tracking-[0.35em] text-lilac">
          Conta digital
        </p>
        <h2 className="stmt-text text-balance max-lg:text-center text-[clamp(2rem,4.6vw,4.4rem)] font-semibold leading-[1.12] tracking-[-0.035em] text-cream">
          Uma conta feita para a cidade que nunca dorme. Pix instantâneo, saldo que rende todo dia e controle total
          na palma da mão. Sem filas, sem tarifas escondidas, sem burocracia.
        </h2>
      </div>
    </section>
  );
}
