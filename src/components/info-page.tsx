import { Reveal } from "./reveal";

export function InfoPage({ eyebrow, title, intro, updated, children }: { eyebrow: string; title: string; intro?: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="container-x pt-12 md:pt-16">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-5xl text-leaf-800 md:text-6xl">{title}</h1>
          {intro && <p className="mt-4 text-lg text-muted">{intro}</p>}
          {updated && <p className="mt-2 text-sm text-muted">Last updated {updated}</p>}
        </Reveal>
        <Reveal delay={0.1} className="prose-legal mt-10 rounded-[2rem] bg-white p-7 shadow-soft md:p-10">
          {children}
        </Reveal>
      </div>
    </div>
  );
}
