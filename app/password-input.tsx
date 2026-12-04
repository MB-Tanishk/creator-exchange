"use client";

import { useState } from "react";
import { ui } from "@/app/ui";
import { Icon } from "@/app/ui-icon";

export function PasswordInput({
  id,
  name,
  autoComplete,
  placeholder = "At least 8 characters",
  value,
  onChange,
  minLength = 8,
  maxLength = 128,
  required = true,
}: {
  id: string;
  name?: string;
  autoComplete: string;
  placeholder?: string;
  value?: string;
  onChange?: (next: string) => void;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">
        <Icon name="lock" size={17} />
      </span>
      <input
        className={`${ui.input} pr-11 pl-10`}
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        minLength={minLength}
        maxLength={maxLength}
        required={required}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-page hover:text-ink"
      >
        <Icon name={visible ? "eyeOff" : "eye"} size={17} />
      </button>
    </div>
  );
}
