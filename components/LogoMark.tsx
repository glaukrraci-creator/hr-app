export default function LogoMark({ size = 32, label }: { size?: number; label?: string }) {
  // Default brand mark: signal-yellow tile with the company's initial.
  return (
    <div
      className="flex items-center justify-center shrink-0 font-display"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: "var(--signal)",
        color: "var(--ink)",
        fontWeight: 700,
        fontSize: size * 0.5,
      }}
      aria-hidden="true"
    >
      {(label || "H").charAt(0).toUpperCase()}
    </div>
  );
}
