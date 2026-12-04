import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  exchange: <><path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4" /></>,
  home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Z" /><path d="M9 21v-7h6v7" /></>,
  discover: <><circle cx="12" cy="12" r="9" /><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z" /></>,
  listings: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8m-8 6h8" /></>,
  wallet: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M21 10h-6a2 2 0 0 0 0 4h6" /></>,
  profile: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" /></>,
  link: <><path d="m10 14 4-4m-6 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)" /></>,
  external: <><path d="M13 5h6v6m0-6-8 8" /><path d="M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  add: <path d="M12 5v14M5 12h14" />,
  coin: <><circle cx="12" cy="12" r="9" /><path d="M12 7v10m-3-2 3 2 3-2m-3-8 3 2m-3-2-3 2" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>,
  flag: <><path d="M4 21V4" /><path d="M4 5h12l-1.5 4L16 13H4" /></>,
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}
