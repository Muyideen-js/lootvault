import { useId } from "react";

/** LootVault mark: a geometric treasure chest with a keyhole lock. */
export function LogoMark({ size = 22 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFB13D" />
          <stop offset="1" stopColor="#FF6A00" />
        </linearGradient>
      </defs>
      <path d="M6 17c0-6 6-10 14-10s14 4 14 10z" fill={`url(#${id})`} />
      <rect x="6" y="18.5" width="28" height="15" rx="2.5" fill={`url(#${id})`} />
      <rect x="6" y="17" width="28" height="3.2" fill="var(--bg)" />
      <rect x="16.5" y="15" width="7" height="9" rx="1.8" fill="var(--bg)" />
      <circle cx="20" cy="19.2" r="1.6" fill="#FFB13D" />
    </svg>
  );
}

/** Mark + wordmark. */
export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span className="text-[15px] leading-none font-semibold tracking-[-0.02em] sm:text-[16px]">
        Loot<span style={{ color: "var(--accent)" }}>Vault</span>
      </span>
    </span>
  );
}
