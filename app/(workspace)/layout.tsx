import type { ReactNode } from "react";
import { signOut } from "@/app/sign-in/actions";
import { SubmitButton } from "@/app/submit-button";
import { Icon } from "@/app/ui-icon";
import { WorkspaceNav } from "./workspace-nav";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-y-3.5 pt-2.5 pb-12 md:grid-cols-[204px_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-8 md:pt-6 md:pb-16 lg:gap-x-12">
      <WorkspaceNav />
      <div className="min-w-0 md:col-start-2 md:row-span-2 md:row-start-1">{children}</div>
      <div className="mt-2 border-t border-line pt-4 md:col-start-1 md:row-start-2 md:mt-0 md:pt-3">
        <form action={signOut}>
          <SubmitButton
            variant="quiet"
            className="w-full justify-center rounded-xl border-line bg-paper md:justify-start md:border-transparent md:bg-transparent md:px-3.5"
            busy="Signing out…"
          >
            <Icon name="logout" size={18} />
            <span>Sign out</span>
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
