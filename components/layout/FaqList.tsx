import type { Faq } from "@/content/guides";

/** Visible FAQ section; the page adds the matching FAQPage JSON-LD. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <section aria-labelledby="faq" className="mt-14 max-w-3xl">
      <h2 id="faq" className="text-2xl font-bold tracking-tight text-zinc-900">
        Frequently asked questions
      </h2>
      <div className="mt-5 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
        {faqs.map((f) => (
          <details key={f.question} className="group px-5 py-1 open:bg-zinc-50/60">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-semibold text-zinc-900 [&::-webkit-details-marker]:hidden">
              {f.question}
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 transition-transform group-open:rotate-45 group-open:bg-accent-soft group-open:text-accent"
              >
                +
              </span>
            </summary>
            <p className="pb-5 leading-7 text-zinc-700">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** FAQPage JSON-LD for the same questions. */
export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
