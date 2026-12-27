import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  title: string;
  text: string;
  children: ReactNode;
};

export function Section({ id, title, text, children }: SectionProps) {
  return (
    <section id={id} className="pt-24 sm:pt-32">
      <h2 className="text-4xl tracking-[-0.04em] sm:text-6xl">{title}</h2>
      <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
        {text}
      </p>
      <div className="mt-12 reveal">{children}</div>
    </section>
  );
}
