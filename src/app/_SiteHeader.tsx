import Link from "next/link";
import LocaleToggle from "./_LocaleToggle";
import ThemeToggle from "./_ThemeToggle";

export default function SiteHeader({ locale, logoFade = true }: { locale: string; logoFade?: boolean }) {
  return (
    <header className="sticky top-0 z-10 border-b border-token bg-bg/80 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-3">
        <Link href={`/${locale}`} className={`font-bold tracking-tight text-fg hover:text-accent${logoFade ? " transition-colors" : ""}`}>
          pokrr
        </Link>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
