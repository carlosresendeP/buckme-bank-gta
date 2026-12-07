"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { markLoaded } from "@/lib/loader";

const pageReady = () =>
  Promise.all([
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })),
  ]);

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      document.documentElement.classList.add("is-loading");
      window.scrollTo(0, 0);

      const finish = () => {
        document.documentElement.classList.remove("is-loading");
        setGone(true);
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        markLoaded();
        finish();
        return;
      }

      const fill = root.current!.querySelector(".pl-fill") as HTMLElement;
      const state = { p: 0 };
      const render = () => {
        fill.style.clipPath = `inset(${100 - state.p}% 0 0 0)`;
      };

      // intro
      const intro = gsap.timeline();
      intro
        .from(".pl-mark", { scale: 0.6, opacity: 0, duration: 1, ease: "expo.out" })
        .from(".pl-char", { yPercent: 110, duration: 0.9, stagger: 0.04, ease: "expo.out" }, 0.15);

      // progress: run to 86 on a clock, finish once the page has really loaded
      const run = gsap.to(state, { p: 86, duration: 1.7, ease: "power2.inOut", onUpdate: render });
      let cancelled = false;

      Promise.all([pageReady(), run.then()]).then(() => {
        if (cancelled) return;
        const out = gsap.timeline({ onComplete: finish });
        out
          .to(state, { p: 100, duration: 0.55, ease: "power3.out", onUpdate: render })
          .to(".pl-mark", { scale: 1.12, duration: 0.5, ease: "power2.in" }, "+=0.1")
          .to(".pl-char", { yPercent: -120, opacity: 0, duration: 0.5, stagger: 0.02, ease: "power3.in" }, "<")
          .to(".pl-mark", { opacity: 0, duration: 0.3 }, "-=0.15")
          .add(markLoaded, "-=0.05")
          .to(".pl-panel", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, stagger: 0.12, ease: "expo.inOut" }, "<");
      });

      return () => {
        cancelled = true;
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100]" aria-hidden>
      {/* two curtains: violet trails the ink one on exit */}
      <div className="pl-panel absolute inset-0 bg-violet [clip-path:inset(0%_0%_0%_0%)]" />
      <div className="pl-panel grain absolute inset-0 bg-ink [clip-path:inset(0%_0%_0%_0%)]">
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center">
            <div className="pl-mark relative h-[clamp(84px,12vh,128px)] w-[clamp(73px,10.4vh,111px)]">
              <span className="absolute inset-0 bg-white/[0.07] [mask:url(/img/logo-mark.png)_center/contain_no-repeat]" />
              <span className="pl-fill absolute inset-0 bg-lilac [clip-path:inset(100%_0_0_0)] [mask:url(/img/logo-mark.png)_center/contain_no-repeat]" />
            </div>
            <p className="mt-6 flex overflow-hidden text-[clamp(1.6rem,3.4vh,2.2rem)] font-semibold tracking-[-0.03em] text-cream">
              {"buckme".split("").map((c, i) => (
                <span key={i} className="pl-char inline-block">
                  {c}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
