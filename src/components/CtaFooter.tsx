"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import EmailForm from "./EmailForm";
import Logo from "./Logo";

const COLS = [
  { title: "Produtos", links: ["Conta digital", "Cartões", "Investimentos", "Empréstimos"] },
  { title: "Empresa", links: ["Sobre nós", "Carreiras", "Imprensa", "Blog"] },
  { title: "Ajuda", links: ["Central de ajuda", "Segurança", "Ouvidoria", "Contato"] },
];

const SOCIAL = [
  {
    name: "Instagram",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
      </>
    ),
  },
  { name: "X", icon: <path d="M4 4l16 16M20 4L4 20" /> },
  {
    name: "LinkedIn",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 014 0v4M12 10v7" />
      </>
    ),
  },
  {
    name: "YouTube",
    icon: (
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="M10.5 9.5l4 2.5-4 2.5z" fill="currentColor" />
      </>
    ),
  },
];

export default function CtaFooter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const split = SplitText.create(".cta-title", {
        type: "words,chars",
        mask: "chars",
        // room under each letter so descenders (y, j, ç) are not clipped by the mask
        charsClass: "cta-char",
      });
      gsap.from(split.chars, {
        yPercent: 110,
        stagger: 0.018,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".cta-title", start: "top 80%" },
      });
      gsap.from(".cta-fade", {
        y: 40,
        opacity: 0,
        stagger: 0.1,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: ".cta-title", start: "top 70%" },
      });
      gsap.fromTo(
        ".ft-giant",
        { yPercent: 60 },
        { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".ft-giant", start: "top bottom", end: "max", scrub: true, invalidateOnRefresh: true } },
      );
      gsap.fromTo(
        ".cta-bg",
        { scale: 1.25 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true } },
      );
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <footer id="abrir" ref={root} className="relative overflow-hidden bg-ink">
      {/* CTA: styled after the buckme transaction screen in the game's phone */}
      <div className="mx-4 sm:mx-8">
        <div className="relative overflow-hidden rounded-[32px] bg-cream sm:rounded-[40px]">
          {/* purple header with the mark pattern */}
          <div className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#a84fff_0%,#8b30f0_55%,#7224d9_100%)] px-5 pb-[clamp(84px,8vw,112px)] pt-5 text-center sm:px-8 sm:pt-6">
            <div
              aria-hidden
              className="cta-bg absolute inset-0 -z-10 bg-[url(/img/mark-pattern.png)] bg-[length:88px_88px] [mask-image:radial-gradient(70%_80%_at_50%_45%,transparent_20%,black_75%)]"
            />

            {/* title bar */}
            <div className="cta-fade flex items-center justify-between text-[14px] font-semibold text-white/90 sm:text-[15px]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden className="text-white/80">
                <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Nova conta</span>
              <span className="w-5" />
            </div>

            {/* where the profile photo sits in the app: the call to action */}
            <h2 className="cta-title mx-auto mt-[clamp(40px,4.5vw,64px)] max-w-[18ch] text-balance text-[clamp(2.4rem,5.2vw,5rem)] font-bold leading-[1] tracking-[-0.035em] text-white">
              Vice City inteira já está aqui. Só falta você.
            </h2>
            <p className="cta-fade mt-5 inline-flex items-center gap-2 text-[16px] font-semibold text-white/90 sm:mt-6 sm:text-[17px]">
              <span aria-hidden className="h-[17px] w-[15px] bg-white [mask:url(/img/logo-mark.png)_center/contain_no-repeat]" />
              buckme
            </p>
          </div>

          {/* light panel; its top edge cuts the purple into the app's downward point */}
          <div className="relative -mt-[clamp(40px,4.5vw,64px)] bg-cream px-5 pb-[clamp(48px,5vw,72px)] pt-[clamp(64px,6vw,88px)] text-center [clip-path:polygon(0_0,50%_clamp(40px,4.5vw,64px),100%_0,100%_100%,0_100%)] sm:px-8">
            <p className="cta-fade text-[clamp(3rem,5.6vw,5rem)] font-bold leading-none tracking-[-0.04em] text-ink tabular-nums">R$ 0,00</p>
            <p className="cta-fade mt-2.5 text-[16px] text-ink/60 sm:text-[17px]">para abrir e manter a sua conta</p>
            <div className="cta-fade mt-[clamp(24px,3vw,36px)] flex justify-center">
              <EmailForm
                id="cta-email"
                label="Abrir minha conta"
                className="!bg-none !bg-white shadow-[0_18px_40px_-20px_rgba(44,17,85,0.45)] ring-1 ring-[#2c1155]/10"
              />
            </div>
            <p className="cta-fade mt-4 text-[13.5px] text-ink/45">Leva menos de cinco minutos. Sem fila e sem papelada.</p>
          </div>
        </div>
      </div>

      {/* footer */}
      <div className="mx-auto max-w-[1320px] px-6 pt-28 sm:px-10">
        <div className="grid gap-16 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-[340px] max-lg:mx-auto max-lg:text-center">
            <Logo />
            <p className="mt-6 text-[15px] leading-[1.65] text-cream/55">
              O banco digital de Vice City. Conta, cartão e investimentos num só app, sem tarifa escondida.
            </p>
            <div className="mt-8 flex gap-2.5 max-lg:justify-center">
              {SOCIAL.map((s) => (
                <a
                  key={s.name}
                  href="#top"
                  aria-label={s.name}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.05] text-cream/70 transition-[background-color,color,translate] duration-300 hover:-translate-y-0.5 hover:bg-lilac hover:text-ink"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    {s.icon}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-y-10 max-lg:text-center sm:grid-cols-3 sm:gap-x-8 sm:gap-y-12">
            {COLS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <p className="text-[14px] font-medium text-cream/40">{c.title}</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2.5 sm:mt-5 sm:block sm:space-y-3.5">
                  {c.links.map((l) => (
                    <li key={l}>
                      <a href="#top" className="text-[15.5px] text-cream/80 transition-colors duration-200 hover:text-lilac">
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-24 flex flex-col gap-5 text-[13.5px] text-cream/40 max-md:items-center max-md:text-center md:flex-row md:items-center md:justify-between">
          <p>© 2026 buckme. Projeto conceitual, não é uma instituição financeira real.</p>
          <div className="flex flex-wrap gap-x-7 gap-y-2 max-md:justify-center">
            {["Privacidade", "Termos de uso", "Cookies"].map((l) => (
              <a key={l} href="#top" className="transition-colors duration-200 hover:text-cream">
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 overflow-hidden" aria-hidden>
        <p className="ft-giant select-none whitespace-nowrap text-center text-[27vw] font-bold leading-[0.8] tracking-[-0.06em] text-[#1d0f36]">
          buckme
        </p>
      </div>
    </footer>
  );
}
