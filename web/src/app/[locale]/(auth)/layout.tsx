import { Suspense } from "react";
import { RibbonBackdrop } from "@/components/effects/ribbon-backdrop";
import { Logo } from "@/components/layout/logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { RedirectSignedIn } from "@/features/auth/components/redirect-signed-in";

export default function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <div className="relative isolate flex flex-1 flex-col items-center justify-center gap-8 px-4 py-14">
        <RibbonBackdrop />
        <Logo />
        <main className="edge-light relative w-full max-w-md overflow-hidden panel p-6 sm:p-9">
          {children}
        </main>
      </div>
      <SiteFooter />
      <Suspense>
        <RedirectSignedIn />
      </Suspense>
    </>
  );
}
