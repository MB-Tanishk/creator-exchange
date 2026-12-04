"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ui } from "./ui";

const workspacePrefixes = ["/dashboard", "/discover", "/listings", "/wallet", "/profile", "/report", "/moderation", "/onboarding"];

export function HeaderNav() {
  const pathname = usePathname();
  if (workspacePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return null;
  }

  return (
    <nav className="flex items-center gap-2" aria-label="Account">
      {pathname !== "/sign-in" && (
        <Link className={ui.btnQuiet} href="/sign-in">
          Sign in
        </Link>
      )}
      {pathname !== "/sign-up" && (
        <Link className={ui.btnPrimary} href="/sign-up">
          Get started
        </Link>
      )}
    </nav>
  );
}
