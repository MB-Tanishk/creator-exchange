import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "@fontsource/barlow-condensed/700.css";
import { ui } from "./ui";
import { Icon } from "./ui-icon";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Creator Exchange", template: "%s | Creator Exchange" },
  description: "Discover and share public posts across the creator community.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a
          className="fixed top-4 left-4 z-30 -translate-y-44 rounded-[10px] border border-field-line bg-paper px-4 py-2.5 text-sm font-bold text-ink focus:translate-y-0"
          href="#main-content"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-sm">
          <div className={`${ui.container} flex min-h-16 items-center justify-between gap-4`}>
            <Link className="inline-flex items-center gap-2.5 text-[1.05rem] font-extrabold tracking-tight text-ink no-underline" href="/">
              <span className="inline-grid size-9 place-items-center rounded-[11px] bg-ink text-paper">
                <Icon name="exchange" size={22} />
              </span>
              <span>Creator Exchange</span>
            </Link>
          </div>
        </header>
        <main className={ui.container} id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="mt-12 border-t border-line bg-paper">
          <div className={`${ui.container} flex flex-wrap items-center justify-between gap-4 py-5 text-sm text-muted`}>
            <p className="m-0">Creator Exchange</p>
            <nav className="flex flex-wrap items-center gap-5" aria-label="Legal">
              <Link className="font-semibold text-muted no-underline hover:text-ink hover:underline" href="/privacy">
                Privacy Policy
              </Link>
              <Link className="font-semibold text-muted no-underline hover:text-ink hover:underline" href="/data-deletion">
                Data Deletion
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
