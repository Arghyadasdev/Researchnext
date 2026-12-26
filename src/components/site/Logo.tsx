import Link from "next/link";

export function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id="rn-logo-bg" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16405f" />
          <stop offset="1" stopColor="#0a796f" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#rn-logo-bg)" />
      <path d="M9.5 16.2c3.6 2.2 6.7 2.2 10.5 0 3.8 2.2 6.9 2.2 10.5 0" stroke="#F6F1E7" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M9.5 22c3.6 2.2 6.7 2.2 10.5 0 3.8 2.2 6.9 2.2 10.5 0" stroke="#F6F1E7" strokeWidth="2.1" strokeLinecap="round" opacity="0.7" />
      <path d="M9.5 27.8c3.6 2.2 6.7 2.2 10.5 0 3.8 2.2 6.9 2.2 10.5 0" stroke="#F6F1E7" strokeWidth="2.1" strokeLinecap="round" opacity="0.4" />
      <circle cx="20" cy="10.2" r="2.1" fill="#E7B56C" />
    </svg>
  );
}

export function Logo({
  tone = "dark",
  href = "/",
  size = 38,
}: {
  tone?: "dark" | "light";
  href?: string;
  size?: number;
}) {
  return (
    <Link href={href} className={`brand ${tone === "light" ? "brand--light" : ""}`} aria-label="ResearchNest — home">
      <LogoMark size={size} />
      <span className="brand-word">
        Research<em>Nest</em>
      </span>
    </Link>
  );
}
