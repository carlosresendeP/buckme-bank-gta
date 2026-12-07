"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import Logo from "./Logo";

const links = [
  { label: "Conta digital", href: "#conta" },
  { label: "Cartões", href: "#cartoes" },
  { label: "Benefícios", href: "#beneficios" },
];

export default function Navbar() {
  const ref = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useGSAP(
    () => {
      gsap.from(".nav-item", { y: -20, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07, delay: 0.2 });

      // flat on the hero at the top; a floating bar once you scroll, and it stays
      const bar = ref.current!;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          bar.dataset.scrolled = self.scroll() > 40 ? "true" : "false";
        },
      });

      // highlight the section currently in the middle of the screen
      links.forEach((l, i) => {
        const el = document.querySelector(l.href);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: "bottom 50%",
          refreshPriority: -1, // after the pinned sections, so their spacing is counted
          onToggle: (self) => setActive((cur) => (self.isActive ? i : cur === i ? null : cur)),
        });
      });
    },
    { scope: ref },
  );

  // slide the highlight pill under the active link
  useLayoutEffect(() => {
    const measure = () => {
      const el = active === null ? null : linkRefs.current[active];
      const li = el?.parentElement;
      setPill(el && li ? { left: li.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="group fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-[padding] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] sm:px-6 sm:pt-5 data-[scrolled=true]:pt-2.5 sm:data-[scrolled=true]:pt-3"
    >
      <nav
        aria-label="Principal"
        className="mx-auto grid h-[60px] max-w-[1320px] grid-cols-[1fr_auto] items-center gap-3 rounded-[20px] px-2 transition-[max-width,height,padding,background-color,box-shadow] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] sm:h-[68px] sm:px-4 md:grid-cols-[1fr_auto_1fr] group-data-[scrolled=true]:h-[58px] group-data-[scrolled=true]:max-w-[1272px] group-data-[scrolled=true]:bg-[#231347]/65 group-data-[scrolled=true]:bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.015))] group-data-[scrolled=true]:pl-4 group-data-[scrolled=true]:pr-2 group-data-[scrolled=true]:shadow-[0_24px_48px_-22px_rgba(0,0,0,0.9),0_8px_18px_-12px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12),inset_0_0_0_1px_rgba(207,168,255,0.1)] group-data-[scrolled=true]:backdrop-blur-2xl group-data-[scrolled=true]:backdrop-saturate-150"
      >
        <a
          href="#top"
          aria-label="buckme, início"
          className="nav-item min-w-0 justify-self-start"
        >
          <Logo compact />
        </a>

        {/* links: a quiet segmented group with a pill that follows the section you are reading */}
        <ul className="nav-item relative hidden items-center rounded-full bg-white/[0.06] p-1 ring-1 ring-inset ring-white/[0.06] backdrop-blur-md transition-[background-color,box-shadow] duration-500 md:flex group-data-[scrolled=true]:bg-transparent group-data-[scrolled=true]:ring-transparent group-data-[scrolled=true]:backdrop-blur-none">
          <span
            aria-hidden
            className="absolute bottom-1 top-1 rounded-full bg-white/[0.12] transition-[left,width,opacity] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ left: pill?.left ?? 0, width: pill?.width ?? 0, opacity: pill ? 1 : 0 }}
          />
          {links.map((l, i) => (
            <li key={l.href} className="relative">
              <a
                ref={(el) => {
                  linkRefs.current[i] = el;
                }}
                href={l.href}
                aria-current={active === i ? "location" : undefined}
                className={`block rounded-full px-[18px] py-2 text-[14.5px] font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac ${active === i ? "text-cream" : "text-cream/70 hover:text-cream"}`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#abrir"
          className="nav-item group/cta inline-flex h-10 shrink-0 items-center gap-2 justify-self-end whitespace-nowrap rounded-full bg-cream pl-4 pr-3.5 group-data-[scrolled=true]:bg-lilac group-data-[scrolled=true]:hover:bg-lilac-soft text-[14px] font-semibold text-ink shadow-[0_6px_16px_-8px_rgba(0,0,0,0.6)] transition-[background-color,translate] duration-300 hover:-translate-y-px hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac sm:h-11 sm:pl-5 sm:pr-4 sm:text-[14.5px] group-data-[scrolled=true]:h-10"
        >
          Abrir conta
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden className="transition-transform duration-300 group-hover/cta:translate-x-0.5 max-[399px]:hidden">
            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </nav>
    </header>
  );
}
