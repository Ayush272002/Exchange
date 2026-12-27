import { useLocale } from "next-intl";
import { getPathname } from "./navigation";

/** For the moments when following a link isn't the right way to move. */
export function useAddress() {
  const locale = useLocale();
  const localised = (href: string) => getPathname({ href, locale });
  return {
    /** Matches the address to what the page already shows. */
    replace: (path: string) =>
      window.history.replaceState(null, "", localised(path)),
    /**
     * Loads the page from the server. Needed after logging in or out, because
     * the router remembers pages as they were before.
     */
    load: (path: string) => window.location.replace(localised(path)),
  };
}
