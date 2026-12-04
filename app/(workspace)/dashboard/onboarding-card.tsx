"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChoiceChips } from "@/app/choice-chips";
import { ui } from "@/app/ui";
import { Icon } from "@/app/ui-icon";

type OnboardingCardProps = {
  email?: string;
  initialDisplayName: string;
  initialPhoneNumber: string;
  initialNiche: string;
  initialLanguage: string;
  initialIsPublic: boolean;
  niches: Record<string, string>;
  languages: Record<string, string>;
};

function isPhoneInputValid(value: string) {
  const compact = value.trim().replace(/[\s()-]+/g, "");
  return /^\+?[0-9]{10,15}$/.test(compact);
}

export function OnboardingCard({
  email,
  initialDisplayName,
  initialPhoneNumber,
  initialNiche,
  initialLanguage,
  initialIsPublic,
  niches,
  languages,
}: OnboardingCardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [niche, setNiche] = useState(initialNiche || "lifestyle");
  const [language, setLanguage] = useState(initialLanguage || "en");
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function goToStepTwo() {
    const cleanName = displayName.trim();
    if (!cleanName || cleanName.length > 80) {
      setError("Enter your name or creator name (up to 80 characters).");
      return;
    }
    if (!isPhoneInputValid(phoneNumber)) {
      setError("Enter a valid 10 to 15 digit mobile number (e.g. +91 98765 43210).");
      return;
    }
    setError(null);
    setStep(2);
  }

  async function saveOnboarding(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1) {
      goToStepTwo();
      return;
    }
    if (!niche || !language) {
      setError("Choose your niche and language to finish setup.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/me/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          display_name: displayName.trim(),
          phone_number: phoneNumber.trim(),
          niche,
          language,
          is_public: isPublic,
        }),
      });
      if (!response.ok) {
        setError("Could not save your details right now. Check your inputs and try again.");
        setSaving(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while saving your profile. Try again.");
      setSaving(false);
    }
  }

  return (
    <div
      className="mb-6 rounded-[24px] border border-accent/25 bg-paper p-5 sm:p-7"
      role="region"
      aria-labelledby="onboarding-title"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-0.5 text-xs font-extrabold text-success">
            <Icon name="check" size={14} /> Quick setup
          </span>
          <h2 id="onboarding-title" className="mt-2 mb-0.5 text-xl sm:text-2xl">
            Complete your creator onboarding
          </h2>
          <p className="m-0 text-sm text-muted">
            {step === 1
              ? "Add your name and private mobile number so we can personalize your account."
              : "Pick your content niche and primary language to tailor discovery."}
            {email ? ` (${email})` : ""}
          </p>
        </div>
        <span className="rounded-full bg-lavender px-3 py-1 text-xs font-extrabold text-ink">
          Step {step} of 2
        </span>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2" aria-hidden="true">
        <div className="h-1.5 rounded-full bg-accent" />
        <div className={`h-1.5 rounded-full transition-colors ${step === 2 ? "bg-accent" : "bg-line"}`} />
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-error/25 bg-error-wash px-4 py-3 text-sm font-semibold text-error" role="alert">
          {error}
        </p>
      )}

      <form className="grid gap-4" onSubmit={saveOnboarding} noValidate>
        {step === 1 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className={ui.fieldLabel} htmlFor="onboard-name">
              Your name
              <input
                className={ui.input}
                id="onboard-name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Aarav Sharma"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                maxLength={80}
              />
            </label>

            <label className={ui.fieldLabel} htmlFor="onboard-phone">
              Mobile number (private)
              <input
                className={ui.input}
                id="onboard-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
                maxLength={20}
              />
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-muted">
                Private on your account — never shown to other members.
              </span>
              <button type="button" onClick={goToStepTwo} className={ui.btnPrimary}>
                Continue <Icon name="arrow" size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            <ChoiceChips
              label="Primary content niche"
              choices={niches}
              value={niche}
              onChange={setNiche}
            />

            <ChoiceChips
              label="Primary language"
              choices={languages}
              value={language}
              onChange={setLanguage}
            />

            <label className="flex min-h-[42px] cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-page px-3.5 py-3 text-sm">
              <input
                className="mt-0.5 size-[18px] flex-none accent-accent"
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              <span>
                <strong className="block font-bold text-ink">Show my creator name to other members in discovery</strong>
                <span className="text-xs text-muted">Private by default. Your mobile number is always kept private.</span>
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                className={ui.btnSecondary}
              >
                <Icon name="back" size={16} /> Back
              </button>
              <button type="submit" className={ui.btnPrimary} disabled={saving}>
                {saving ? "Saving…" : "Finish setup"}
                {!saving && <Icon name="check" size={18} />}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
