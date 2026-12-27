import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Logo } from "@/components/layout/logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { LogoutButton } from "@/components/auth/logout-button";
import { getUser } from "@/lib/auth/session";
import { redirect } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: t("title") };
}

export default function AccountPage() {
  const t = useTranslations("Account");
  return (
    <>
      <header className="border-b">
        <div className="page-width flex h-16 items-center">
          <Logo />
        </div>
      </header>
      <main className="page-width flex flex-1 flex-col gap-8 py-12">
        <h1 className="text-3xl sm:text-4xl">{t("title")}</h1>
        <Suspense fallback={<p role="status">{t("loading")}</p>}>
          <AccountDetails />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function AccountDetails() {
  const [user, t] = await Promise.all([getUser(), getTranslations("Account")]);
  if (!user)
    return redirect({
      href: { pathname: "/login", query: { next: "/account" } },
      locale: await getLocale(),
    });

  const details = [
    { label: t("email"), value: user.email },
    { label: t("accountId"), value: user.accountId },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col items-start gap-6 panel p-6 sm:p-8">
        <dl className="w-full divide-y">
          {details.map(({ label, value }) => (
            <div key={label} className="py-4 first:pt-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 break-all">{value}</dd>
            </div>
          ))}
        </dl>
        <LogoutButton />
      </div>
      <section className="panel p-6 sm:p-8">
        <h2 className="text-xl">{t("balancesTitle")}</h2>
        <p className="mt-2 max-w-md text-pretty text-muted-foreground">
          {t("balancesEmpty")}
        </p>
      </section>
    </div>
  );
}
