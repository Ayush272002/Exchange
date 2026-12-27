import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Logo() {
  const t = useTranslations("Navigation");
  return (
    <Link
      href="/"
      aria-label={t("home")}
      className="flex items-center gap-2.5 text-lg font-semibold tracking-tight"
    >
      {/* Two orders meeting in the middle. */}
      <svg aria-hidden viewBox="0 0 24 24" className="size-6">
        <path className="fill-up" d="M2 4h13v5H7v3H2z" />
        <path className="fill-foreground" d="M22 20H9v-5h8v-3h5z" />
      </svg>
      Exchange
    </Link>
  );
}
