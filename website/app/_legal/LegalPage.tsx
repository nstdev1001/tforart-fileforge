import type { ReactNode } from "react";

export type LegalDocument = {
  title: string;
  intro: ReactNode;
  sections: { title: string; body: ReactNode }[];
};

/** A link that leaves the site. */
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function LegalPage({
  document,
  dates,
}: {
  document: LegalDocument;
  dates: { effective: string; updated: string };
}) {
  return (
    <article className="mx-auto max-w-4xl px-4 pt-14 pb-24 sm:px-6 md:pt-24">
      <h1 className="display text-[2.6rem] sm:text-6xl">{document.title}</h1>
      <p className="mt-6 text-lg leading-relaxed text-ink/70">{document.intro}</p>
      <p className="mt-3 text-sm text-ink/60">
        {dates.effective} · {dates.updated}
      </p>
      <div className="liquid-glass mt-10 divide-y divide-ink/10 rounded-3xl px-5 sm:px-10">
      {document.sections.map((section, index) => (
        <section
          key={section.title}
          className="py-8 text-[15px] sm:py-10 leading-relaxed text-ink/80 [&_a]:font-semibold [&_a]:text-pine [&_a]:underline [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
        >
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            {index + 1}. {section.title}
          </h2>
          {section.body}
        </section>
      ))}
      </div>
    </article>
  );
}
