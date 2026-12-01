"use client";

import { track } from "@/lib/analytics";

export function Fuente({ href, children, id }: { href: string; children: React.ReactNode; id: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("evidence_source_clicked", { product: "escritorio", source: id })}
      className="underline underline-offset-4 hover:text-tinta"
    >
      {children}
    </a>
  );
}
