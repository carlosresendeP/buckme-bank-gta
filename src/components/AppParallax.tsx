"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const STATS = [
  { value: 2.4, decimals: 1, prefix: "", suffix: " mi", label: "clientes em Vice City" },
  { value: 0, decimals: 0, prefix: "R$ ", suffix: "", label: "em tarifas de manutenção" },
  { value: 4.9, decimals: 1, prefix: "", suffix: "★", label: "de nota nas lojas de apps" },
  { value: 98, decimals: 0, prefix: "", suffix: "s", label: "para abrir sua conta" },
];

export default function AppParallax() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };

        // depth layers
        gsap.fromTo(".ap-phone", { y: 160, rotate: -6 }, { y: -80, rotate: 2, ease: "none", scrollTrigger: st });
        gsap.fromTo(".ap-chip-1", { y: 260 }, { y: -220, ease: "none", scrollTrigger: st });
        gsap.fromTo(".ap-chip-2", { y: 360 }, { y: -320, ease: "none", scrollTrigger: st });
        gsap.fromTo(".ap-chip-3", { y: 120 }, { y: -120, ease: "none", scrollTrigger: st });
        gsap.fromTo(".ap-card", { y: 300, rotate: 30 }, { y: -260, rotate: 8, ease: "none", scrollTrigger: st });
        gsap.fromTo(".ap-ring", { scale: 0.7, rotate: 0 }, { scale: 1.15, rotate: 90, ease: "none", scrollTrigger: st });

        gsap.from(".ap-copy > *", {
          y: 50,
          opacity: 0,
          stagger: 0.1,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: ".ap-copy", start: "top 78%" },
        });
      });

      // count up
      gsap.utils.toArray<HTMLElement>(".ap-count").forEach((el) => {
        const target = Number(el.dataset.value);
        const dec = Number(el.dataset.decimals);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 2.2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
          onUpdate: () => {
            el.textContent = obj.v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-gradient-to-b from-ink via-[#1a0b35] to-ink px-6 py-36 sm:px-10">
      <div className="mx-auto grid max-w-[1320px] items-center gap-20 lg:grid-cols-2">
        <div className="ap-copy max-lg:mx-auto max-lg:max-w-[560px] max-lg:text-center">
          <p className="mb-4 flex items-center gap-3 max-lg:justify-center text-[13px] font-semibold uppercase tracking-[0.35em] text-lilac">
            App buckme
          </p>
          <h2 className="text-[clamp(2.2rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-cream">
            A cidade inteira cabe <span className="text-gradient-lilac">no seu bolso.</span>
          </h2>
          <p className="mt-6 max-w-[480px] max-lg:mx-auto text-[17px] leading-relaxed text-[#cdb9e8]">
            Pague, invista, divida a conta da balada e acompanhe cada centavo em tempo real. Tudo em um app desenhado para
            ser rápido como a cidade.
          </p>

          <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-white/10 pt-10">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="text-[clamp(2.2rem,3.4vw,3.2rem)] font-bold leading-none tracking-[-0.04em] text-cream">
                  {s.prefix}
                  <span className="ap-count" data-value={s.value} data-decimals={s.decimals}>
                    0
                  </span>
                  <span className="text-lilac">{s.suffix}</span>
                </dt>
                <dd className="mt-2 text-[15px] text-cream/55">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* parallax composition */}
        <div className="relative mx-auto h-[640px] w-full max-w-[520px]">
          <div className="ap-ring absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-lilac/20" />
          <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(140,70,255,0.45),transparent)] blur-2xl" />

          <div className="ap-card absolute -right-6 top-6 w-[150px] opacity-90 sm:right-0">
            <Image src="/img/card-purple.webp" alt="" width={863} height={1373} sizes="150px" className="h-auto w-full drop-shadow-2xl" />
          </div>

          {/* phone */}
          <div className="ap-phone absolute left-1/2 top-1/2 -ml-[150px] -mt-[300px] h-[600px] w-[300px] rounded-[48px] border border-white/15 bg-[#0c0618] p-3 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.8),inset_0_0_0_6px_#1c1030]">
            <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-gradient-to-b from-[#4a1b97] via-[#2a0f58] to-[#150a2b] p-6">
              <div className="mx-auto mb-6 h-6 w-24 rounded-full bg-black/60" />
              <p className="text-[13px] text-cream/60">Saldo disponível</p>
              <p className="mt-1 text-[34px] font-bold tracking-[-0.03em] text-cream">R$ 12.480,90</p>
              <p className="mt-1 text-[13px] font-semibold text-emerald-300">+ R$ 3,42 rendidos hoje</p>
              <div className="mt-6 grid grid-cols-4 gap-2">
                {["Pix", "Pagar", "Cartões", "Investir"].map((a) => (
                  <div key={a} className="flex flex-col items-center gap-1.5">
                    <span className="h-11 w-11 rounded-2xl bg-white/10 ring-1 ring-white/10" />
                    <span className="text-[11px] text-cream/70">{a}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl bg-white/[0.06] p-4">
                <p className="text-[12px] text-cream/55">Fatura atual</p>
                <p className="mt-1 text-[20px] font-bold text-cream">R$ 1.893,40</p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-white/10">
                  <div className="h-full w-[38%] rounded-full bg-gradient-to-r from-lilac to-violet" />
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  ["Neon Club", "- R$ 180,00"],
                  ["Ocean Drive Taxi", "- R$ 32,50"],
                  ["Cashback", "+ R$ 9,10"],
                ].map(([n, v]) => (
                  <div key={n} className="flex items-center justify-between text-[13px]">
                    <span className="text-cream/80">{n}</span>
                    <span className={v.startsWith("+") ? "text-emerald-300" : "text-cream/60"}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* floating chips */}
          <div className="ap-chip-1 absolute -left-2 top-[18%] rounded-2xl border border-white/10 bg-[#1d0f36]/80 px-5 py-4 shadow-2xl backdrop-blur-xl sm:-left-10">
            <p className="text-[12px] text-cream/55">Pix recebido</p>
            <p className="text-[18px] font-bold text-emerald-300">+ R$ 1.250,00</p>
          </div>
          <div className="ap-chip-2 absolute -right-2 bottom-[16%] rounded-2xl border border-white/10 bg-[#1d0f36]/80 px-5 py-4 shadow-2xl backdrop-blur-xl sm:-right-8">
            <p className="text-[12px] text-cream/55">Cashback do mês</p>
            <p className="text-[18px] font-bold text-lilac">R$ 214,80</p>
          </div>
          <div className="ap-chip-3 absolute bottom-[6%] left-[2%] flex items-center gap-3 rounded-full border border-white/10 bg-[#1d0f36]/80 px-4 py-3 shadow-2xl backdrop-blur-xl">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            <p className="text-[13px] font-semibold text-cream">Compra aprovada com biometria</p>
          </div>
        </div>
      </div>
    </section>
  );
}
