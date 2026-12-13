"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  { title: "Zugewiesen", time: "07:45", text: "Das Büro weist die Aufgabe zu: Priorität hoch, Checkliste mit drei Punkten." },
  { title: "Angenommen", time: "07:52", text: "Stefan nimmt die Aufgabe an." },
  { title: "Gestartet", time: "08:30", text: "Stefan beginnt mit der Arbeit. Die Verwaltung sieht, dass die Aufgabe läuft." },
  { title: "Abgeschlossen", time: "11:10", text: "Alle Punkte sind erledigt. Zeitstempel und Kommentare bleiben gespeichert." },
];

export default function OrderFlow() {
  const ref = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ol ref={ref} className="relative grid gap-9 md:grid-cols-4 md:gap-6">
      {/* Pipe: horizontal on desktop, vertical on phones */}
      <div className="absolute hidden md:block left-[12.5%] right-[12.5%] top-[19px] h-[12px] rounded-full" style={{ background: "#14505e" }} aria-hidden="true" />
      <div
        className="absolute hidden md:block left-[12.5%] top-[19px] h-[12px] rounded-full"
        style={{ background: "var(--signal)", width: on ? "75%" : "0%", transition: "width 2600ms cubic-bezier(0.45, 0, 0.2, 1) 300ms" }}
        aria-hidden="true"
      />
      <div className="absolute md:hidden left-[19px] top-[22px] bottom-[22px] w-[12px] rounded-full" style={{ background: "#14505e" }} aria-hidden="true" />
      <div
        className="absolute md:hidden left-[19px] top-[22px] w-[12px] rounded-full"
        style={{ background: "var(--signal)", height: on ? "calc(100% - 44px)" : "0%", transition: "height 2600ms cubic-bezier(0.45, 0, 0.2, 1) 300ms" }}
        aria-hidden="true"
      />

      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
          <span
            className="relative z-10 h-[50px] w-[50px] shrink-0 rounded-full flex items-center justify-center font-display text-[18px]"
            style={{
              fontWeight: 700,
              background: on ? "var(--signal)" : "var(--petrol-900)",
              color: on ? "var(--ink)" : "#6f8f98",
              border: `3px solid ${on ? "var(--signal)" : "#1f6b7b"}`,
              transition: "background 400ms ease, color 400ms ease, border-color 400ms ease",
              transitionDelay: on ? `${300 + i * 800}ms` : "0ms",
            }}
          >
            {i + 1}
          </span>
          <div className="md:mt-5 min-w-0">
            <p className="font-display text-white text-[20px]" style={{ fontWeight: 600 }}>{s.title}</p>
            <p className="text-[13px] mt-0.5" style={{ color: "var(--signal)" }}>{s.time} Uhr</p>
            <p className="text-[14.5px] mt-2 leading-relaxed" style={{ color: "#b9d0d6" }}>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
