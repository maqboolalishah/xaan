import type { Page } from "@/content/pages";

export function ContentPage({ page, children }: { page: Page; children?: React.ReactNode }) {
  return (
    <article className="wrap pt-6 pb-24 md:pt-10">
      <h1 className="display max-w-5xl text-6xl md:text-9xl">{page.title}</h1>
      <p className="mt-6 max-w-2xl text-xl md:text-2xl">{page.intro}</p>
      {children}
      <div className="mt-12 grid gap-10 md:mt-20">
        {page.sections.map(([h, b]) => <section key={h} className="grid gap-3 md:grid-cols-[1fr_1.6fr] md:gap-10"><h2 className="display text-4xl">{h}</h2><p className="max-w-[62ch] text-lg leading-relaxed">{b}</p></section>)}
      </div>
    </article>
  );
}
