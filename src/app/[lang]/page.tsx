import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import JoinRoomForm from "../_JoinRoomForm";
import NewRoomButton from "../_NewRoomButton";
import ThemeToggle from "../_ThemeToggle";
import LocaleToggle from "../_LocaleToggle";
import RoomPreview from "./_RoomPreview";
import { locales, getDict } from "@/i18n/shared";
import type { Locale } from "@/i18n/types";

const SITE_URL = "https://pokrr.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<Record<string, string>>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!(locales as string[]).includes(lang)) return {};
  // `absolute` : le titre contient déjà la marque, on évite le suffixe « · pokrr » du template.
  const title = `pokrr — ${lang === "fr" ? "Planning Poker gratuit en ligne, sans inscription" : "Free Online Planning Poker, No Sign-up"}`;
  const description =
    lang === "fr"
      ? "Planning poker en ligne gratuit et sans inscription : créez une salle, partagez le lien, votez en temps réel. Fibonacci, T-Shirt, heures. Sans pub."
      : "Free online planning poker, no sign-up: create a room, share the link, vote in real time. Fibonacci, T-shirt sizing, hours. No ads.";
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}`,
      images: [{ url: `${SITE_URL}/${lang}/opengraph-image`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/${lang}/opengraph-image`],
    },
  };
}

export default async function LangHome({ params }: { params: Promise<Record<string, string>> }) {
  const { lang } = await params;
  if (!(locales as string[]).includes(lang)) notFound();
  const locale = lang as Locale;
  const d = getDict(locale);

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": ["WebApplication", "SoftwareApplication"],
    "@id": `${SITE_URL}/${lang}/#webapp`,
    name: "pokrr",
    url: `${SITE_URL}/${lang}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, Any browser",
    description: d.tagline,
    inLanguage: locale === "fr" ? "fr-FR" : "en-US",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    featureList: d.features.map((f) => f.title),
    isAccessibleForFree: true,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: d.howToTitle,
    description: d.tagline,
    inLanguage: locale === "fr" ? "fr-FR" : "en-US",
    step: d.howToSteps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.title,
      text: s.desc,
    })),
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale === "fr" ? "fr-FR" : "en-US",
    mainEntity: d.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="min-h-screen bg-bg text-fg">
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-10 px-6 py-16">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <LocaleToggle />
            <ThemeToggle />
          </div>
          <header className="space-y-3">
            <p className="anim-fade-up text-5xl font-bold tracking-tight text-balance sm:text-6xl">pokrr</p>
            <h1 className="anim-fade-up text-fg-soft text-pretty" style={{ '--delay': '80ms' } as CSSProperties}>{d.tagline}</h1>
          </header>
          <section className="anim-fade-up space-y-6" style={{ '--delay': '160ms' } as CSSProperties}>
            <NewRoomButton />
            <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-muted">
              <span className="h-px flex-1 bg-token" />
              <span>{d.or}</span>
              <span className="h-px flex-1 bg-token" />
            </div>
            <JoinRoomForm />
            <p className="text-xs text-faint text-center">
              {d.trustLine}
            </p>
          </section>
          <footer className="anim-fade-up space-y-2 text-xs text-muted" style={{ '--delay': '240ms' } as CSSProperties}>
            <p>{d.pageFooter}</p>
            <p>
              <Link href={`/${locale}/changelog`} className="underline underline-offset-2 hover:text-fg">{d.changelogTitle}</Link>
            </p>
          </footer>
        </main>
      </div>

      <RoomPreview locale={locale} />

      <section id="comment" aria-label={d.howToTitle} className="border-t border-token bg-surface px-6 py-24">
        <div className="mx-auto max-w-xl space-y-12">
          <h2 className="anim-fade-up text-2xl font-bold tracking-tight text-balance">{d.howToTitle}</h2>
          <ol className="space-y-12">
            {d.howToSteps.map((step, i) => (
              <li key={step.title} className="anim-fade-up flex gap-6" style={{ '--delay': `${i * 90}ms` } as CSSProperties}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent">
                  {i + 1}
                </span>
                <div className="space-y-1.5 pt-0.5">
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted text-pretty">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="features" aria-label={d.featuresTitle} className="border-t border-token bg-bg px-6 py-20">
        <div className="mx-auto max-w-2xl space-y-10">
          <h2 className="text-2xl font-bold tracking-tight text-balance">{d.featuresTitle}</h2>
          <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
            {d.features.map((f) => (
              <li key={f.title} className="space-y-2 border-t border-token py-6">
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted text-pretty">{f.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Guides" className="border-t border-token bg-surface px-6 py-16">
        <div className="mx-auto max-w-2xl space-y-6">
          <h2 className="text-lg font-semibold tracking-tight">
            Guides
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
            <li>
              <a href={`/${locale}/planning-poker-remote`} className="block rounded-lg border border-token px-4 py-3 hover:border-accent hover:text-accent transition-colors">
                {locale === "fr" ? "Planning poker en remote →" : "Remote planning poker →"}
              </a>
            </li>
            <li>
              <a href={`/${locale}/planning-poker-scrum`} className="block rounded-lg border border-token px-4 py-3 hover:border-accent hover:text-accent transition-colors">
                {locale === "fr" ? "Planning poker Scrum →" : "Scrum planning poker →"}
              </a>
            </li>
            <li>
              <a href={`/${locale}/blog/${locale === "fr" ? "guide-complet-planning-poker" : "complete-guide-planning-poker"}`} className="block rounded-lg border border-token px-4 py-3 hover:border-accent hover:text-accent transition-colors">
                {locale === "fr" ? "Guide complet du planning poker →" : "Complete planning poker guide →"}
              </a>
            </li>
            <li>
              <a href={`/${locale}/blog`} className="block rounded-lg border border-token px-4 py-3 hover:border-accent hover:text-accent transition-colors">
                {locale === "fr" ? "Tous les articles →" : "All articles →"}
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section id="faq" aria-label={d.faqTitle} className="border-t border-token bg-bg px-6 py-24">
        <div className="mx-auto max-w-lg space-y-10">
          <h2 className="text-2xl font-bold tracking-tight text-balance">{d.faqTitle}</h2>
          <dl className="divide-y divide-token">
            {d.faq.map((item) => (
              <div key={item.q} className="space-y-2 py-6 first:pt-0 last:pb-0">
                <dt className="font-semibold">{item.q}</dt>
                <dd className="text-sm text-muted text-pretty">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
