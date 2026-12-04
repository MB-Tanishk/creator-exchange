"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { isInviteToken } from "@/lib/identity/auth-mode";
import { ui } from "../../ui";
import { acceptInvitation } from "./actions";

function AcceptButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={ui.btnPrimary} disabled={pending}>
      {pending ? "Accepting invitation…" : "Accept invitation"}
    </button>
  );
}

export function InviteForm() {
  const [token, setToken] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const readInvite = () => {
      const value = new URLSearchParams(window.location.hash.slice(1)).get("token_hash");
      if (value === null) {
        setToken((current) => current ?? null);
        return;
      }
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      setToken(isInviteToken(value) ? value : null);
    };
    readInvite();
    window.addEventListener("hashchange", readInvite);
    return () => window.removeEventListener("hashchange", readInvite);
  }, []);

  if (token === undefined) return <p>Checking your invitation…</p>;
  if (!token) return <p>Open the complete invitation link from your email.</p>;

  return (
    <form className="grid gap-3.5" action={acceptInvitation}>
      <input type="hidden" name="token_hash" value={token} />
      <AcceptButton />
    </form>
  );
}
