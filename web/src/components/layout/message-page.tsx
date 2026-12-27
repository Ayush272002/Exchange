import type { ReactNode } from "react";

/** A short full-page message, used for errors and missing pages. */
export function MessagePage({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action: ReactNode;
}) {
  return (
    <main className="page-width flex flex-1 flex-col items-center justify-center gap-5 py-20 text-center">
      <h1 className="max-w-2xl text-4xl sm:text-5xl">{title}</h1>
      <p className="text-lg text-muted-foreground">{text}</p>
      <div className="mt-3">{action}</div>
    </main>
  );
}
