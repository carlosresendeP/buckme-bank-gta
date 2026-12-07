"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

type Item = { title: string; text: string };

const LEFT: Item[] = [
  {
    title: "Transações sem limite",
    text: "Transferências na hora, 24 horas por dia, sem custo e sem teto diário.",
  },
  {
    title: "Rende todo dia",
    text: "O saldo parado trabalha sozinho e você saca quando quiser.",
  },
  {
    title: "Cashback na conta",
    text: "Dinheiro de volta em reais, direto no saldo. Nada de pontos que vencem.",
  },
];

const RIGHT: Item[] = [
  {
    title: "Cartão virtual",
    text: "Crie um cartão para cada compra online e apague quando terminar.",
  },
  {
    title: "Biometria",
    text: "Toda transação passa pelo seu rosto antes de sair da conta.",
  },
  {
    title: "Gente de verdade",
    text: "Atendimento humano a qualquer hora, com resposta em até dois minutos.",
  },
];

function Benefit({ item, align }: { item: Item; align: "l" | "r" }) {
  return (
    <li className={`bn-item max-lg:text-center ${align === "l" ? "bn-from-l lg:text-right" : "bn-from-r"}`}>
      <h3 className="text-[clamp(1.3rem,1.9vw,1.75rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-cream">{item.title}</h3>
      <p className={`mt-2.5 max-w-[32ch] text-[15.5px] leading-[1.6] text-cream/55 max-lg:mx-auto ${align === "l" ? "lg:ml-auto" : ""}`}>{item.text}</p>
    </li>
  );
}

export default function Benefits() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".bn-title", { type: "lines,words", mask: "lines", linesClass: "pb-[0.1em]" });
        gsap
          .timeline({ scrollTrigger: { trigger: ".bn-title", start: "top 80%" } })
          .from(split.words, { yPercent: 110, duration: 1.1, stagger: 0.04, ease: "expo.out" })
          .from(".bn-lede", { y: 20, opacity: 0, duration: 1, ease: "expo.out" }, 0.3);

        gsap
          .timeline({ scrollTrigger: { trigger: ".bn-stage", start: "top 72%" } })
          .from(".bn-from-l", { x: -36, opacity: 0, duration: 1.1, stagger: 0.1, ease: "expo.out" }, 0)
          .from(".bn-from-r", { x: 36, opacity: 0, duration: 1.1, stagger: 0.1, ease: "expo.out" }, 0.05)
          .from(".bn-halo", { scale: 0.6, opacity: 0, duration: 1.4, ease: "expo.out" }, 0);

        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section id="beneficios" ref={root} className="relative z-10 px-6 pb-[clamp(110px,16vh,190px)] pt-[clamp(40px,8vh,110px)] sm:px-10">
      <div className="mx-auto max-w-[1240px]">
        <div className="mx-auto max-w-[1000px] text-center">
          <h2 className="bn-title text-balance text-[clamp(2rem,4.2vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-cream">
            <span className="block">Tudo o que um banco deveria ser.</span> <span className="block text-cream/40">Nada do que te atrasa.</span>
          </h2>
          <p className="bn-lede mx-auto mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-cream/60">
            Feito para quem não espera. Rápido no dia a dia, claro em cada cobrança e protegido do primeiro ao último toque.
          </p>
        </div>

        <div className="bn-stage mt-[clamp(48px,9vh,96px)] grid items-center gap-x-[clamp(32px,4vw,64px)] gap-y-14 lg:grid-cols-[1fr_auto_1fr]">
          <ul className="order-2 grid gap-10 sm:grid-cols-2 lg:order-none lg:grid-cols-1 lg:gap-[clamp(40px,7vh,68px)]">
            {LEFT.map((it) => (
              <Benefit key={it.title} item={it} align="l" />
            ))}
          </ul>

          {/* the 3D coin lands here (rendered by CoinLayer) */}
          <div className="order-1 mx-auto lg:order-none">
            <div className="coin-slot relative aspect-square w-[min(68vw,320px)] lg:w-[min(30vw,50vh,420px)]">
              <div className="bn-halo absolute -bottom-[16%] left-1/2 h-[9%] w-[62%] -translate-x-1/2 rounded-[50%] bg-black/80 blur-2xl" />
            </div>
          </div>

          <ul className="order-3 grid gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:gap-[clamp(40px,7vh,68px)]">
            {RIGHT.map((it) => (
              <Benefit key={it.title} item={it} align="r" />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
