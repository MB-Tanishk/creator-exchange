"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/app/ui-icon";

const items = [
  { path: "/dashboard", label: "Overview", icon: "home" },
  { path: "/discover", label: "Discover", icon: "discover" },
  { path: "/listings", label: "Listings", icon: "listings" },
  { path: "/wallet", label: "Wallet", icon: "wallet" },
  { path: "/profile", label: "Profile", icon: "profile" },
] as const;

export function WorkspaceNav() {
  const pathname = usePathname();
  return (
    <nav
      className="grid grid-cols-5 gap-1 border-b border-line pb-2 md:col-start-1 md:row-start-1 md:grid-cols-1 md:gap-1 md:border-b-0 md:pb-0"
      aria-label="Creator workspace"
    >
      {items.map(({ path, label, icon }) => {
        const active = pathname === path;
        return (
          <Link
            key={path}
            href={path}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-center text-[0.72rem] no-underline transition-colors motion-reduce:transition-none md:min-h-[44px] md:flex-row md:justify-start md:gap-3 md:px-3.5 md:py-2 md:text-left md:text-[0.9rem] ${
              active
                ? "border-accent/25 bg-sky font-extrabold text-ink"
                : "border-transparent font-bold text-muted hover:bg-paper hover:text-ink"
            }`}
          >
            <Icon name={icon} size={19} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
