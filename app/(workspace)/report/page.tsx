import Link from "next/link";
import { redirect } from "next/navigation";
import { ChoiceField, StatusMessage } from "@/app/fields";
import { SubmitButton } from "@/app/submit-button";
import { ui } from "@/app/ui";
import { readChoice } from "@/lib/campaigns/listings";
import { reportReasons } from "@/lib/campaigns/reporting";
import { requireMember } from "@/lib/identity/require-member";

export const dynamic = "force-dynamic";
export const metadata = { title: "Report listing" };

async function submitReport(form: FormData) {
  "use server";
  const { client } = await requireMember();
  const listing = String(form.get("listing") ?? "");
  const reason = readChoice(reportReasons, form.get("reason"));
  const details = String(form.get("details") ?? "").trim();
  const query = new URLSearchParams({ listing });
  if (!reason || details.length > 500) {
    query.set("status", "invalid");
  } else {
    const { error } = await client.from("reports").insert({ campaign_id: listing, reason, details });
    query.set("status", error?.code === "23505" ? "duplicate" : error ? "failed" : "sent");
  }
  redirect(`/report?${query}`);
}

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ listing?: string; status?: string }>;
}) {
  const { client, memberId } = await requireMember();
  const { listing, status } = await searchParams;
  const { data } =
    typeof listing === "string"
      ? await client
          .from("campaigns")
          .select("id, title")
          .eq("id", listing)
          .eq("state", "active")
          .neq("owner_id", memberId)
          .maybeSingle()
      : { data: null };

  return (
    <section>
      <nav className={ui.navBack}>
        <Link className={ui.textLink} href="/discover">Back to discovery</Link>
      </nav>
      <h1 className={ui.pageTitle}>Report listing</h1>
      <StatusMessage
        status={status}
        messages={{
          invalid: "Choose a reason and keep details under 500 characters.",
          duplicate: "You have already reported this listing.",
          failed: "Could not send the report.",
          sent: "Report sent for review.",
        }}
      />
      {data && status !== "sent" && status !== "duplicate" ? (
        <>
          <p className="mb-4 font-semibold text-muted">{data.title}</p>
          <form action={submitReport} className={`${ui.card} grid max-w-[38rem] gap-3.5`}>
            <input type="hidden" name="listing" value={data.id} />
            <ChoiceField name="reason" label="Reason" choices={reportReasons} />
            <label className={ui.fieldLabel}>
              Details (optional)
              <textarea className={ui.input} name="details" maxLength={500} rows={4} />
            </label>
            <SubmitButton busy="Sending…">Send report</SubmitButton>
          </form>
        </>
      ) : (
        !data && !status && <p className="text-muted">This listing is unavailable for reporting.</p>
      )}
    </section>
  );
}
