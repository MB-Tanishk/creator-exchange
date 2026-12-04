import { redirect } from "next/navigation";
import { ChoiceField, StatusMessage } from "@/app/fields";
import { SubmitButton } from "@/app/submit-button";
import { ui } from "@/app/ui";
import { languages, niches } from "@/lib/campaigns/listings";
import { profileValues, saveCreatorProfile } from "@/lib/identity/profile";
import { requireMember } from "@/lib/identity/require-member";

export const dynamic = "force-dynamic";
export const metadata = { title: "Creator profile" };

async function saveProfile(form: FormData) {
  "use server";
  const { client, memberId } = await requireMember();
  const values = profileValues({
    display_name: form.get("display_name"),
    niche: form.get("niche"),
    language: form.get("language"),
    is_public: form.get("is_public") === "on",
  });
  if (!values) redirect("/profile?status=invalid");

  const { data, error } = await saveCreatorProfile(client, memberId, values);
  redirect(error || !data ? "/profile?status=failed" : "/profile?status=saved");
}

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { client, memberId } = await requireMember();
  const { status } = await searchParams;
  const { data, error } = await client.from("creator_profiles").select("*").eq("user_id", memberId).maybeSingle();

  return (
    <section>
      <div className={ui.pageHeading}>
        <div>
          <h1 className={ui.pageTitle}>Creator profile</h1>
          <p className={ui.pageSubtitle}>Choose what other creators see in discovery.</p>
        </div>
      </div>

      <StatusMessage
        status={status}
        messages={{
          invalid: "Check your profile details.",
          failed: "Could not save your profile. Try again.",
          saved: "Profile saved.",
        }}
      />

      {error ? (
        <p className="text-error">Could not load your profile.</p>
      ) : (
        <form action={saveProfile} className={`${ui.card} grid max-w-[38rem] gap-3.5`}>
          <label className={ui.fieldLabel}>
            Display name
            <input className={ui.input} name="display_name" defaultValue={data?.display_name} required maxLength={80} />
          </label>
          <ChoiceField name="niche" label="Niche" choices={niches} defaultValue={data?.niche} />
          <ChoiceField name="language" label="Language" choices={languages} defaultValue={data?.language} />
          <label className="flex min-h-[42px] items-start gap-2.5 text-[0.92rem]">
            <input
              className="mt-1 size-[19px] flex-none accent-accent"
              type="checkbox"
              name="is_public"
              defaultChecked={data?.is_public}
            />
            <span>Show my creator name to other members in discovery</span>
          </label>
          <SubmitButton>Save profile</SubmitButton>
        </form>
      )}
    </section>
  );
}
