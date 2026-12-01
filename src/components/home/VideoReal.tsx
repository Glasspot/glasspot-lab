"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

/** Video real, sin sonido, que se reproduce solo mientras está en pantalla. */
export function VideoReal({
  src,
  poster,
  alt,
  id,
  className = "",
}: {
  src: string;
  poster: string;
  alt: string;
  id: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let visto = false;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          v.play().catch(() => {});
          if (!visto) {
            visto = true;
            track("section_viewed", { product: "escritorio", section: `video-${id}` });
          }
        } else v.pause();
      },
      { threshold: 0.4 },
    );
    obs.observe(v);
    return () => obs.disconnect();
  }, [id]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={alt}
      className={`w-full rounded-2xl border border-gris-1 bg-gris-1 object-cover ${className}`}
    />
  );
}
