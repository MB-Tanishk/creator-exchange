import Link from "next/link";
import { redirect } from "next/navigation";
import { StatusMessage } from "@/app/fields";
import { SubmitButton } from "@/app/submit-button";
import { ui } from "@/app/ui";
import { readChoice } from "@/lib/campaigns/listings";
import { reportReasons } from "@/lib/campaigns/reporting";
import { requireMember } from "@/lib/identity/require-member";

export const dynamic = "force-dynamic";
export const metadata = { title: "Moderation" };

async function requireModerationStaff() {
  const member = await requireMember();
  const admin = member.roles.some((role) => role === "admin" || role === "super_admin");
  if (!admin && !member.roles.includes("moderator")) redirect("/dashboard");
  return { ...member, admin };
}

async function resolveReport(form: FormData) {
  "use server";
  const { client } = await requireModerationStaff();
  const id = String(form.get("report") ?? "");
  const decision = form.get("decision");
  const note = String(form.get("note") ?? "").trim();
  if ((decision !== "dismissed" && decision !== "removed") || !note || note.length > 500) {
    redirect("/moderation?status=invalid");
  }

  const { error } = await client.rpc("resolve_listing_report", { report: id, decision, note });
  if (error?.code === "P0002") redirect("/moderation?status=closed");
  redirect(error ? "/moderation?status=failed" : "/moderation?status=resolved");
}

async function assignReport(form: FormData) {
  "use server";
  const { client, admin } = await requireModerationStaff();
  if (!admin) redirect("/dashboard");
  const report = String(form.get("report") ?? "");
  const assignee = String(form.get("assignee") ?? "");
  const { error } = await client.rpc("assign_listing_report", { report, assignee });
  redirect(error ? "/moderation?status=failed" : "/moderation?status=assigned");
}

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { client, admin, memberId } = await requireModerationStaff();
  const { status } = await searchParams;
  let queue = client
    .from("reports")
    .select("id, reason, details, campaign_id, assigned_to, campaigns(title, canonical_url)")
    .eq("status", "open")
    .order("created_at")
    .order("id")
    .limit(30);
  if (!admin) queue = queue.eq("assigned_to", memberId);
  const [{ data, error }, staff] = await Promise.all([
    queue,
    admin ? client.rpc("list_report_moderators") : Promise.resolve(null),
  ]);

  return (
    <section>
      <nav className={ui.navBack}>
        <Link className={ui.textLink} href="/dashboard">Dashboard</Link>
      </nav>
      <div className={ui.pageHeading}>
        <div>
          <h1 className={ui.pageTitle}>Moderation</h1>
          <p className={ui.pageSubtitle}>Review open listing reports and record decisions.</p>
        </div>
      </div>

      <StatusMessage
        status={status}
        messages={{
          invalid: "Enter a decision reason.",
          failed: "Could not save the decision.",
          closed: "This report has already been resolved or is unavailable.",
          assigned: "Moderator assigned.",
          resolved: "Decision recorded.",
        }}
      />

      {error && (
        <p className="mb-4 rounded-xl bg-error-wash px-4 py-3 text-[0.92rem] font-semibold text-error" role="alert">
          Could not load the moderation queue. Refresh to try again.
        </p>
      )}
      {data && data.length === 0 && (
        <div className={ui.card}>
          <p className="m-0 text-muted">No open reports.</p>
        </div>
      )}

      <ul className="m-0 grid list-none gap-3.5 p-0">
        {data?.map((report) => (
          <li key={report.id} className={ui.listCard}>
            {report.campaigns ? (
              <a
                className={ui.textLink}
                href={report.campaigns.canonical_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {report.campaigns.title} (opens original post)
              </a>
            ) : (
              <p className="mb-1 font-bold">Listing {report.campaign_id}</p>
            )}
            <p className="mt-1 mb-1 text-sm font-semibold text-ink">
              {reportReasons[readChoice(reportReasons, report.reason) ?? "other"]}
            </p>
            {report.details && <p className="mb-3 text-sm text-muted">{report.details}</p>}
            {admin && staff?.data?.length ? (
              <form className="mt-3.5 grid max-w-[38rem] gap-3" action={assignReport}>
                <input type="hidden" name="report" value={report.id} />
                <label className={ui.fieldLabel}>
                  Assigned moderator
                  <select className={ui.input} name="assignee" defaultValue={report.assigned_to ?? ""} required>
                    <option value="" disabled>Select a moderator</option>
                    {staff.data.map(({ id, display_name }) => (
                      <option key={id} value={id}>{display_name}</option>
                    ))}
                  </select>
                </label>
                <SubmitButton variant="secondary">Assign moderator</SubmitButton>
              </form>
            ) : null}
            <form className="mt-3.5 grid max-w-[38rem] gap-3" action={resolveReport}>
              <input type="hidden" name="report" value={report.id} />
              <label className={ui.fieldLabel}>
                Decision reason
                <textarea className={ui.input} name="note" required maxLength={500} rows={3} />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <SubmitButton variant="secondary" name="decision" value="dismissed">Dismiss report</SubmitButton>
                <SubmitButton variant="danger" name="decision" value="removed">Remove listing</SubmitButton>
              </div>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
