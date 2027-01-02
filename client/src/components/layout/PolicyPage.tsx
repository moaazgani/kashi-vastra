import type { PolicyPageData } from '../../types/policy'
import { contact } from '../../data/policies'

interface PolicyPageProps {
  data: PolicyPageData
}

export default function PolicyPage({ data }: PolicyPageProps) {
  return (
    <article className="mx-auto max-w-3xl px-1 pb-12 sm:px-2">
      <header className="mb-8 text-center sm:mb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">
          {data.eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-4xl text-[var(--brown)] sm:text-5xl">
          {data.title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[var(--muted)]">
          {data.intro}
        </p>
        <p className="mt-3 text-xs text-[var(--muted)]">
          Last updated: {data.lastUpdated}
        </p>
      </header>

      <div className="overflow-hidden border border-[var(--line)] bg-[var(--ivory)]">
        {data.sections.map((section) => (
          <section
            key={section.title}
            className="border-b border-[var(--line)] px-5 py-6 last:border-b-0 sm:px-8"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold)]">
              {section.title}
            </h2>
            <div className="mt-3 space-y-2 text-sm leading-7 text-[var(--brown)]">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-6 border-t border-[var(--line)] pt-5 text-sm leading-7 text-[var(--muted)]">
        <p className="font-medium text-[var(--brown)]">Contact</p>
        <p>
          <a className="hover:text-[var(--warm)]" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </p>
        <p>
          <a className="hover:text-[var(--warm)]" href={`tel:${contact.phone}`}>
            {contact.phone}
          </a>
        </p>
      </section>
    </article>
  )
}
