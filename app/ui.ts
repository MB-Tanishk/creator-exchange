const btnBase =
  "inline-flex min-h-[42px] w-fit max-w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-center text-[0.88rem] leading-tight font-bold no-underline transition duration-150 motion-reduce:transition-none active:translate-y-px disabled:cursor-wait disabled:opacity-65";

export const ui = {
  container: "mx-auto w-[min(100%-2rem,74rem)]",
  btnPrimary: `${btnBase} border-transparent bg-accent text-paper hover:not-disabled:bg-accent-hover`,
  btnSecondary: `${btnBase} border-line bg-paper text-ink hover:not-disabled:border-field-line hover:not-disabled:bg-sky`,
  btnQuiet: `${btnBase} border-transparent bg-transparent px-3 text-muted hover:not-disabled:border-line hover:not-disabled:bg-paper hover:not-disabled:text-ink`,
  btnDanger: `${btnBase} border-error/35 bg-error-wash text-error hover:not-disabled:border-error hover:not-disabled:bg-error hover:not-disabled:text-paper`,
  textLink:
    "inline-flex min-h-[40px] items-center gap-1.5 text-[0.88rem] font-bold text-accent underline underline-offset-4",
  subtleLink:
    "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-[0.88rem] font-semibold text-muted no-underline transition-colors hover:bg-error-wash hover:text-error",
  card: "rounded-2xl border border-line bg-paper p-4 sm:p-6",
  listCard:
    "rounded-2xl border border-line bg-paper px-5 py-4 transition-colors motion-reduce:transition-none hover:border-field-line",
  fieldLabel: "grid min-w-0 gap-1.5 text-[0.88rem] font-bold text-ink",
  input:
    "min-h-[42px] w-full rounded-[10px] border border-field-line bg-paper px-3 py-2 font-medium text-ink caret-accent placeholder:text-muted/75 focus:border-accent",
  pill: "inline-flex items-center rounded-full bg-sky px-2.5 py-0.5 text-xs font-extrabold capitalize text-ink",
  pageHeading: "mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3",
  pageTitle: "mb-1 text-[1.85rem] sm:text-[2.2rem]",
  pageSubtitle: "m-0 text-[0.95rem] text-muted",
  sectionTitle: "text-xl font-extrabold",
  navBack: "my-3.5 flex flex-wrap gap-x-4 gap-y-2",
} as const;
