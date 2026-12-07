"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const CARDS = [
  {
    name: "Essencial",
    tag: "Para o dia a dia.",
    dot: "#e4d2ff",
    src: "/img/card-lilac.webp",
    w: 862,
    h: 1367,
    desc: "O cartão de todo dia. Sem anuidade e sem letra miúda, com dinheiro de volta em cada compra.",
    specs: [
      ["Anuidade", "R$ 0"],
      ["Cashback", "1%"],
      ["Cartão virtual", "Na hora"],
    ],
    note: "Pix no crédito sem juros no primeiro mês.",
    glow: "rgba(220,200,255,0.35)",
  },
  {
    name: "Neon",
    tag: "Para quem vive a noite.",
    dot: "#a463ff",
    src: "/img/card-purple.webp",
    w: 863,
    h: 1373,
    desc: "Para quem sai à noite. Mais retorno em bares, shows e eventos, e acesso antes de todo mundo.",
    specs: [
      ["Cashback", "2%"],
      ["Pré-venda", "Shows"],
      ["Anuidade", "Isenta*"],
    ],
    note: "*Com R$ 1.500 em compras no mês.",
    glow: "rgba(150,80,255,0.45)",
  },
  {
    name: "Premium",
    tag: "O topo de Vice City.",
    dot: "#e8b84a",
    src: "/img/card-premium.webp",
    w: 930,
    h: 1410,
    desc: "Para quem não pega fila. Salas VIP, concierge pessoal e o maior cashback da casa, no Brasil e fora dele.",
    specs: [
      ["Cashback", "3%"],
      ["Salas VIP", "Ilimitadas"],
      ["Concierge", "24h"],
    ],
    note: "Disponível somente por convite.",
    glow: "rgba(124,58,237,0.42)",
  },
];

export default function CardsShowcase() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: pinned horizontal scroll with 3D card turns
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const track = root.current!.querySelector(".sc-track") as HTMLElement;
        const distance = () => track.scrollWidth - window.innerWidth;

        const scrollTween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ".sc-pin",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        gsap.to(".sc-progress", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: ".sc-pin", start: "top top", end: () => `+=${distance()}`, scrub: true },
        });

        gsap.utils.toArray<HTMLElement>(".sc-panel").forEach((panel) => {
          const card = panel.querySelector(".sc-card");
          const copy = panel.querySelectorAll(".sc-copy > *");

          gsap.fromTo(
            card,
            { rotationY: -55, rotationZ: -8, scale: 0.82 },
            {
              rotationY: 30,
              rotationZ: 6,
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: scrollTween, start: "left right", end: "right left", scrub: true },
            },
          );

          gsap.from(copy, {
            y: 60,
            opacity: 0,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: panel, containerAnimation: scrollTween, start: "left 70%", end: "left 30%", scrub: true },
          });
        });
      });

      // Mobile / tablet: vertical reveals
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".sc-panel").forEach((panel) => {
          gsap.from(panel.querySelectorAll(".sc-card, .sc-copy > *"), {
            y: 60,
            opacity: 0,
            stagger: 0.08,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: panel, start: "top 75%" },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="cartoes" ref={root} className="relative bg-ink">
      <div className="sc-pin relative overflow-hidden lg:flex lg:h-screen lg:flex-col">
        {/* header */}
        <div className="pointer-events-none relative z-10 shrink-0 px-6 pt-28 sm:px-10 lg:pt-[clamp(76px,12vh,120px)]">
          <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-6 max-lg:justify-center max-lg:text-center">
            <div>
              <h2 className="max-w-[14ch] text-balance max-lg:mx-auto text-[clamp(1.9rem,min(4vw,6.4vh),3.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-cream">
                Um cartão para cada <span className="text-cream/40">noite da cidade.</span>
              </h2>
            </div>
            <div className="hidden h-[3px] w-56 overflow-hidden rounded-full bg-white/10 lg:block">
              <div className="sc-progress h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-lilac to-violet" />
            </div>
          </div>
        </div>

        {/* track */}
        <div className="sc-track flex flex-col gap-24 px-6 py-20 sm:px-10 lg:min-h-0 lg:w-max lg:flex-1 lg:flex-row lg:items-center lg:gap-0 lg:px-0 lg:py-0">
          {CARDS.map((c, i) => (
            <article
              key={c.name}
              className="sc-panel relative flex flex-col items-center gap-12 lg:h-full lg:w-[100vw] lg:flex-row lg:justify-center lg:gap-24 lg:px-[8vw]"
            >
              <div className="relative [perspective:1600px]">
                <div
                  className="absolute inset-[-25%] rounded-full blur-3xl"
                  style={{ background: `radial-gradient(closest-side, ${c.glow}, transparent)` }}
                />
                <div className="sc-card relative w-[min(300px,70vw)] [transform-style:preserve-3d] lg:w-[min(330px,24vw,40vh)]">
                  <Image src={c.src} alt={`Cartão buckme ${c.name}`} width={c.w} height={c.h} sizes="330px" className="h-auto w-full drop-shadow-[0_50px_60px_rgba(0,0,0,0.6)]" />
                  <div className="card-sheen" style={{ ["--sheen-delay" as string]: `${i * 0.8}s` }} />
                </div>
              </div>

              <div className="sc-copy relative w-full max-w-[460px] max-lg:text-center">
                <h3 className="text-[clamp(2.4rem,min(4.6vw,8vh),4.4rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-cream">
                  {c.name}
                </h3>
                <p className="mt-[clamp(8px,1.6vh,14px)] text-[17px] font-medium" style={{ color: c.dot }}>
                  {c.tag}
                </p>
                <p className="mt-[clamp(10px,2vh,18px)] max-w-[40ch] max-lg:mx-auto text-[16px] leading-[1.6] text-cream/60">{c.desc}</p>

                <dl className="mt-[clamp(18px,4vh,36px)] flex flex-wrap gap-x-[clamp(28px,3.2vw,48px)] gap-y-4 max-lg:justify-center">
                  {c.specs.map(([label, value]) => (
                    <div key={label} className="flex flex-col-reverse">
                      <dt className="mt-1 text-[13px] text-cream/50">{label}</dt>
                      <dd className="text-[clamp(1.25rem,1.7vw,1.6rem)] font-semibold tracking-[-0.025em] text-cream tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-[clamp(16px,3.4vh,32px)] flex flex-wrap items-center justify-between gap-4 max-lg:flex-col max-lg:justify-center max-lg:gap-3">
                  <a
                    href="#abrir"
                    className="group inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 text-[14.5px] font-semibold text-ink transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-white"
                  >
                    Quero o {c.name}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="transition-transform duration-300 group-hover:translate-x-0.5">
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                  <p className="text-[13px] text-cream/40">{c.note}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
