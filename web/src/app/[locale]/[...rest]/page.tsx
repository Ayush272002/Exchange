import { notFound } from "next/navigation";

/** Catches unknown addresses so the 404 page is shown in the right language. */
export default function UnknownPage() {
  notFound();
}
