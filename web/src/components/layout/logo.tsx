import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const FRONT = "M12 10C26 10 38 54 52 54";
const BACK = "M52 10C38 10 26 54 12 54";

export function Logo() {
  const t = useTranslations("Navigation");
  return (
    <Link
      href="/"
      aria-label={t("home")}
      className="text-xl font-semibold tracking-tight whitespace-nowrap"
    >
      E<CrossingX />
      change
    </Link>
  );
}

/** The x: buyers and sellers crossing. The browser tab uses app/icon.svg. */
function CrossingX() {
  return (
    <svg
      aria-hidden
      viewBox="5 3 54 58"
      className="mx-px inline-block h-[0.84em] w-auto fill-none align-[-0.15em]"
      strokeWidth="12"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="logo-buy" x2="1" y2="1">
          <stop className="[stop-color:var(--up-glow)]" />
          <stop offset="1" className="[stop-color:var(--up)]" />
        </linearGradient>
        <linearGradient id="logo-sell" x2="1" y2="1">
          <stop className="[stop-color:var(--down)]" />
          <stop offset="1" className="[stop-color:var(--down-glow)]" />
        </linearGradient>
        {/* Cuts a gap where the front ribbon passes over. */}
        <mask
          id="logo-gap"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="64"
          height="64"
        >
          <path d="M0 0h64v64H0z" fill="white" />
          <path d={FRONT} stroke="black" strokeWidth="20" />
        </mask>
      </defs>
      <path d={BACK} stroke="url(#logo-sell)" mask="url(#logo-gap)" />
      <path d={FRONT} stroke="url(#logo-buy)" />
    </svg>
  );
}
