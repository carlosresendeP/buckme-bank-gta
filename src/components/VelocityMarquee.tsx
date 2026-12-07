"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const ITEMS = [
  "Pix sem custo",
  "Zero tarifa",
  "Aceito em todo o estado de Leonida",
  "Cashback na hora",
  "Saldo que rende todo dia",
  "Atendimento humano 24h",
];

/** Brand mark used as the separator, drawn from the logo asset. */
const Mark = () => (
  <span
    aria-hidden
    className="mx-[clamp(20px,2.6vw,40px)] inline-block h-[0.62em] w-[0.54em] shrink-0 bg-lilac [mask:url(/img/logo-mark.png)_center/contain_no-repeat]"
  />
);

/** Typographic ticker; scroll velocity nudges the speed. */
export default function VelocityMarquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = root.current!.querySelector(".mq-track") as HTMLElement;
      let x = 0;
      let boost = 0;

      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          boost = gsap.utils.clamp(-5, 5, self.getVelocity() / 500);
        },
      });

      const tick = () => {
        const half = track.scrollWidth / 2;
        x -= 0.6 + Math.abs(boost);
        if (x <= -half) x += half;
        gsap.set(track, { x });
        boost *= 0.93;
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        st.kill();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative z-10 overflow-hidden bg-ink py-[clamp(28px,4.5vw,56px)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-label={ITEMS.join(", ")}>
      <ul aria-hidden className="mq-track flex w-max items-center whitespace-nowrap will-change-transform">
        {[...ITEMS, ...ITEMS].map((label, i) => (
          <li
            key={i}
            className={`flex items-center text-[clamp(1.6rem,3.4vw,3rem)] font-semibold leading-none tracking-[-0.03em] ${i % 2 ? "text-cream/35" : "text-cream"}`}
          >
            {label}
            <Mark />
          </li>
        ))}
      </ul>
    </div>
  );
}
