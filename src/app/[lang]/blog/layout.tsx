import type { ReactNode } from "react";
import Link from "next/link";
import SiteHeader from "../../_SiteHeader";
import { getDict } from "@/i18n/shared";
import type { Locale } from "@/i18n/types";

export default async function BlogLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<Record<string, string>>;
}) {
  const { lang } = await params;
  const d = getDict(lang as Locale);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader locale={lang} logoFade={false} />
      <main className="mx-auto max-w-2xl px-6 py-12">
        {children}
      </main>
      <footer className="border-t border-token py-8 text-center text-xs text-muted">
        <Link href={`/${lang}`} className="hover:text-fg">← pokrr</Link>
        <span aria-hidden="true" className="mx-2">·</span>
        <Link href={`/${lang}/changelog`} className="hover:text-fg">{d.changelogTitle}</Link>
      </footer>
    </div>
  );
}
