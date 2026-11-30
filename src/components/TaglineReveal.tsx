"use client";

import { useEffect, useRef } from "react";

/**
 * Large tagline whose words move from a muted tone to full colour one at a time as they cross a trigger
 * line at 40% from the bottom of the viewport. One IntersectionObserver watches every word.
 * Reduced motion: CSS shows all words at full colour immediately.
 */
export function TaglineReveal({ text, lines }: { text: string; lines?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const rows = lines ?? [text];

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const words = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-word-on", "");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -40% 0px", threshold: 1 },
    );
    words.forEach((w) => io.observe(w));
    return () => io.disconnect();
  }, []);

  let index = 0;
  return (
    <p ref={ref} className="mx-auto max-w-[680px] text-center heading-3 text-fg">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {rows.map((row, r) => (
          <span key={r} className="block">
            {row.split(" ").map((word) => {
              const key = index++;
              return (
                <span key={key} data-word="" className="inline-block whitespace-pre">
                  {`${word} `}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </p>
  );
}
