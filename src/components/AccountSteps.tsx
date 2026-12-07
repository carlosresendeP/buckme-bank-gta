"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Section 2. On desktop the section pins and the buckme coin (CoinLayer) drops
 * onto the track, then rolls across the three steps as you scroll. The step
 * under the coin lights up. Phones and tablets get the three steps stacked.
 */

const STEPS = [
  {
    at: "0:00",
    title: "Baixe o app",
    desc: "Informe nome, CPF e e-mail. Sem papelada e sem passar numa agência.",
  },
  {
    at: "1:24",
    title: "Confirme quem é você",
    desc: "Uma selfie e a foto do documento. A análise leva menos de dois minutos.",
  },
  {
    at: "4:12",
    title: "Use na hora",
    desc: "O cartão virtual aparece pronto para Pix, compras online e carteiras digitais.",
  },
];

export default function AccountSteps() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [rolling, setRolling] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".as-title", { type: "lines,words", mask: "lines", linesClass: "pb-[0.1em]" });
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 70%" } })
          .from(split.words, { yPercent: 110, duration: 1.1, stagger: 0.045, ease: "expo.out" })
          .from(".as-step", { y: 28, opacity: 0, duration: 1, stagger: 0.08, ease: "expo.out" }, 0.25);
        return () => split.revert();
      });

      // desktop: pin while the coin rolls across the track (CoinLayer reads the same range)
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        setRolling(true);
        ScrollTrigger.create({
          trigger: ".as-pin",
          start: "top top",
          end: "+=200%",
          pin: true,
          onUpdate: (self) => setActive(Math.min(2, Math.round(self.progress * 2))),
        });
        return () => setRolling(false);
      });
    },
    { scope: root },
  );

  return (
    <section id="conta" ref={root} className="relative z-10">
      <div className="as-pin relative flex flex-col justify-center px-6 py-[clamp(96px,14vh,150px)] sm:px-10 lg:h-screen lg:py-0 lg:pt-[clamp(72px,9vh,96px)]">
        <div className="mx-auto w-full max-w-[1240px]">
          <h2 className="as-title mx-auto max-w-[16ch] text-balance text-center text-[clamp(2.3rem,min(5vw,8vh),4.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-cream">
            Sua conta aberta em menos de cinco minutos.
          </h2>

          {/* the coin rolls along the bottom edge of this track (desktop) */}
          <div className="coin-track relative mt-[clamp(16px,3vh,32px)] hidden h-[clamp(150px,24vh,230px)] lg:block" aria-hidden />

          <ol className="mt-12 grid gap-12 sm:grid-cols-3 sm:gap-8 lg:mt-[clamp(20px,3.6vh,36px)]">
            {STEPS.map((s, i) => {
              const lit = !rolling || i <= active;
              const current = rolling && i === active;
              return (
                <li key={s.title} className="as-step mx-auto max-w-[30ch] text-center">
                  <p
                    className={`text-[14px] font-medium tabular-nums transition-colors duration-500 ${current ? "text-lilac" : lit ? "text-cream/60" : "text-cream/25"}`}
                  >
                    {s.at}
                  </p>
                  <h3
                    className={`mt-2 text-[clamp(1.35rem,2vw,1.85rem)] font-semibold tracking-[-0.03em] transition-colors duration-500 ${lit ? "text-cream" : "text-cream/30"}`}
                  >
                    {s.title}
                  </h3>
                  <p
                    className={`mt-2.5 text-[15.5px] leading-[1.6] transition-colors duration-500 ${lit ? "text-cream/60" : "text-cream/20"}`}
                  >
                    {s.desc}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
