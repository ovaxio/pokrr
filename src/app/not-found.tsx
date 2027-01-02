import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { defaultLocale, getDict, locales } from "@/i18n/shared";
import type { Locale } from "@/i18n/types";
import ApplyTheme from "./_ApplyTheme";

// Next envoie ce fichier avec toutes les routes, salles comprises : rester léger, sans DictProvider.

async function getLocale(): Promise<Locale> {
  const locale = (await headers()).get("x-locale");
  return locales.find((l) => l === locale) ?? defaultLocale;
}

export async function generateMetadata(): Promise<Metadata> {
  const d = getDict(await getLocale());
  return { title: d.notFoundTitle, description: d.notFoundText, robots: { index: false } };
}

export default async function NotFound() {
  const locale = await getLocale();
  const d = getDict(locale);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 bg-bg px-6 py-16 text-center text-fg">
      <ApplyTheme />
      <Link href={`/${locale}`} className="text-lg font-bold tracking-tight hover:text-accent transition-colors">
        pokrr
      </Link>
      <div className="max-w-md space-y-3">
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="text-2xl font-bold tracking-tight text-balance">{d.notFoundTitle}</h1>
        <p className="text-sm text-muted text-pretty">{d.notFoundText}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 text-sm">
        <Link
          href={`/${locale}`}
          className="rounded-lg bg-accent px-5 py-2.5 font-semibold text-white hover:opacity-90 transition-opacity"
        >
          {d.notFoundHome}
        </Link>
        <Link href={`/${locale}/blog`} className="text-muted hover:text-fg transition-colors">
          {d.blogBackLink}
        </Link>
      </div>
    </main>
  );
}
