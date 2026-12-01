"use client";

import { track } from "@/lib/analytics";

export type Pregunta = { p: string; r: React.ReactNode };

export function Preguntas({ items }: { items: Pregunta[] }) {
  return (
    <div className="divide-y divide-gris-1 rounded-3xl border border-gris-1 bg-white">
      {items.map((it, i) => (
        <details
          key={it.p}
          className="group px-5 sm:px-8"
          onToggle={(e) => {
            if ((e.target as HTMLDetailsElement).open) track("faq_opened", { product: "escritorio", question: i + 1 });
          }}
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px]">
            {it.p}
            <span aria-hidden className="text-xl font-light text-gris-3 transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="pb-5 text-[15px] leading-relaxed text-gris-4">{it.r}</div>
        </details>
      ))}
    </div>
  );
}
