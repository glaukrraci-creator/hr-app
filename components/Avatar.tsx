function initials(name?: string | null) {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export default function Avatar({
  photoData,
  name,
  size = 32,
}: {
  photoData?: string | null;
  name?: string | null;
  size?: number;
}) {
  if (photoData) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoData}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="rounded-full object-cover shrink-0"
      />
    );
  }
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 font-semibold select-none"
      style={{
        width: size,
        height: size,
        background: "var(--accent-soft)",
        color: "var(--accent-dark)",
        fontSize: Math.max(11, size * 0.38),
      }}
      aria-hidden="true"
    >
      {initials(name) || "·"}
    </div>
  );
}
