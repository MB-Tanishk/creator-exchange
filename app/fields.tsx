import { ui } from "./ui";

export function ChoiceField({
  name,
  label,
  choices,
  defaultValue,
  optional = false,
}: {
  name: string;
  label: string;
  choices: Record<string, string>;
  defaultValue?: string;
  optional?: boolean;
}) {
  return (
    <label className={ui.fieldLabel}>
      {label}
      <select className={ui.input} name={name} required={!optional} defaultValue={defaultValue ?? ""}>
        <option value="" disabled={!optional}>{optional ? "Any" : "Select an option"}</option>
        {Object.entries(choices).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </select>
    </label>
  );
}

export function StatusMessage({
  status,
  messages,
}: {
  status?: string;
  messages: Record<string, string>;
}) {
  if (!status || !Object.hasOwn(messages, status)) return null;
  const errors = [
    "invalid",
    "failed",
    "expired",
    "unavailable",
    "duplicate",
    "closed",
    "insufficient",
    "weak-password",
    "password-mismatch",
  ];
  const isError = errors.includes(status);
  return (
    <p
      className={`mb-4 rounded-xl px-4 py-3 text-[0.92rem] font-semibold ${
        isError ? "bg-error-wash text-error" : "bg-mint text-success"
      }`}
      role={isError ? "alert" : "status"}
    >
      {messages[status]}
    </p>
  );
}
