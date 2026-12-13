"use client";

import { useLanguage } from "@/components/LanguageProvider";

// Schematic pipe plan. The yellow flow draws once on load (see .pipe-flow in globals.css).
export default function PipeNetwork() {
  const { t } = useLanguage();

  const tag = (x: number, y: number, w: number, label: string, cls: string) => (
    <g className={`pipe-tag ${cls}`}>
      <rect x={x} y={y} width={w} height={26} rx={13} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.22)" />
      <text x={x + w / 2} y={y + 17.5} textAnchor="middle" fontSize="12.5" fontWeight="500" fill="#e8f3f5" fontFamily="IBM Plex Sans, Segoe UI, sans-serif">
        {label}
      </text>
    </g>
  );

  const P1 = "M -20 60 H 130 Q 170 60 170 100 V 200 Q 170 240 210 240 H 400 Q 440 240 440 280 V 330 Q 440 370 480 370 H 660";
  const P2 = "M 440 280 V 130 Q 440 90 480 90 H 660";
  const P3 = "M 170 200 V 300 Q 170 340 130 340 H -20";

  return (
    <svg viewBox="0 0 640 420" className="w-full h-auto block" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Rohrleitungsplan">
      <defs>
        <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill="#ffffff" opacity="0.1" />
        </pattern>
      </defs>
      <rect width="640" height="420" fill="url(#dots)" />

      {[P1, P2, P3].map((d, i) => (
        <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} stroke="#14505e" strokeWidth="16" />
          <path d={d} stroke="#1f6b7b" strokeWidth="4" />
        </g>
      ))}

      <path className="pipe-flow" d={P1} pathLength={1} fill="none" stroke="#ffc62b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

      <g className="pipe-node n1">
        <circle cx="170" cy="200" r="15" fill="#0a2a33" stroke="#ffc62b" strokeWidth="3" />
        <circle cx="170" cy="200" r="4.5" fill="#ffc62b" />
      </g>
      <g className="pipe-node n2">
        <circle cx="440" cy="280" r="15" fill="#0a2a33" stroke="#ffc62b" strokeWidth="3" />
        <circle cx="440" cy="280" r="4.5" fill="#ffc62b" />
      </g>

      {tag(24, 20, 78, t("login.tag.jobs"), "t1")}
      {tag(86, 188, 62, t("login.tag.team"), "t2")}
      {tag(462, 268, 76, t("login.tag.clients"), "t3")}
      {tag(496, 46, 118, t("login.tag.time"), "t4")}
      {tag(500, 326, 96, t("login.tag.payroll"), "t5")}
      {tag(20, 296, 92, t("login.tag.docs"), "t5")}
    </svg>
  );
}
