"use client";

import { useState, type FormEvent, type PointerEvent, type ReactNode } from "react";

export default function EmailForm({
  id = "email",
  className = "",
  label = "Abrir conta",
}: {
  id?: string;
  className?: string;
  label?: ReactNode;
}) {
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <form
      onSubmit={onSubmit}
      className={`group relative flex w-full max-w-[min(656px,100%,70vh)] flex-col gap-[3px] rounded-[14px] max-sm:max-w-[400px] sm:h-[clamp(50px,5.9vh,64px)] sm:flex-row sm:items-stretch sm:gap-0 bg-gradient-to-r from-[#f4ecf8] via-[#ece0fb] to-[#dccaf7] p-[3px] shadow-[0_20px_60px_-20px_rgba(20,0,60,0.7)] ${className}`}
    >
      <label htmlFor={id} className="sr-only">
        Seu melhor e-mail
      </label>
      <input
        id={id}
        type="email"
        required
        disabled={sent}
        placeholder={sent ? "Convite enviado. Confira sua caixa de entrada ✦" : "Seu melhor e-mail"}
        className="h-12 min-w-0 flex-none bg-transparent sm:flex-1 px-4 text-center text-[16px] sm:h-auto sm:text-left font-medium sm:px-6 sm:text-[clamp(15px,1.7vh,18px)] text-[#3a1a66] placeholder:text-[#7d6a9c] focus:outline-none"
      />
      <button
        type="submit"
        disabled={sent}
        onPointerMove={onMove}
        className="btn-glow flex h-12 shrink-0 items-center justify-center gap-3 rounded-[11px] px-5 sm:h-auto text-[16px] font-semibold text-white sm:px-8 sm:text-[clamp(15px,1.75vh,19px)]"
      >
        <span>{sent ? "Tudo certo" : label}</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="transition-transform duration-300 group-hover:translate-x-1">
          <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </form>
  );
}
