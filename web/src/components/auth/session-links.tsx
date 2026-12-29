import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { SessionSwitch } from "./session-switch";

/** Log in and sign up, or the account for someone who's already in. */
export function SessionLinks() {
  return <SessionSwitch visitor={<VisitorLinks />} member={<AccountLink />} />;
}

function VisitorLinks() {
  const t = useTranslations("Navigation");
  return (
    <>
      <Link href="/login" className="px-3 py-2 text-sm font-medium">
        {t("login")}
      </Link>
      <Button asChild>
        <Link href="/register">{t("register")}</Link>
      </Button>
    </>
  );
}

function AccountLink() {
  const t = useTranslations("Navigation");
  return (
    <Button asChild variant="outline">
      <Link href="/account">{t("account")}</Link>
    </Button>
  );
}
