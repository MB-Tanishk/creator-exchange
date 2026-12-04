"use client";

import { useFormStatus } from "react-dom";
import { ui } from "../ui";

export function SignInButton() {
  const { pending } = useFormStatus();
  return (
    <button className={ui.btnPrimary} type="submit" disabled={pending}>
      {pending ? "Sending link…" : "Send sign-in link"}
    </button>
  );
}
