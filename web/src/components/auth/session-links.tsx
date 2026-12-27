import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getUser } from "@/lib/auth/session";

/** Log in and sign up, or the account for someone who's already in. */
export function SessionLinks() {
  return (
    <Suspense fallback={<VisitorLinks />}>
      <CurrentLinks />
    </Suspense>
  );
}

async function CurrentLinks() {
  // The rest of the page still works when the backend is down.
  const user = await getUser().catch(() => null);
  return user ? <AccountLink /> : <VisitorLinks />;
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
