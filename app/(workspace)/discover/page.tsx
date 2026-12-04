import Link from "next/link";
import { ChoiceField } from "@/app/fields";
import { ui } from "@/app/ui";
import { Icon } from "@/app/ui-icon";
import { languages, niches, platforms, readChoice } from "@/lib/campaigns/listings";
import { discoveryFilters, readDiscovery } from "@/lib/campaigns/discovery";
import { requireMember } from "@/lib/identity/require-member";

export const dynamic = "force-dynamic";
export const metadata = { title: "Discover" };

export default async function DiscoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ platform?: string; niche?: string; language?: string; before?: string }>;
}) {
  const { client, memberId } = await requireMember();
  const filters = discoveryFilters(await searchParams);
  const { platform, niche, language, cursor } = filters;
  const { posts, error, next } = await readDiscovery(client, memberId, filters);
  const filtersQuery = new URLSearchParams();
  if (platform) filtersQuery.set("platform", platform);
  if (niche) filtersQuery.set("niche", niche);
  if (language) filtersQuery.set("language", language);
  const nextQuery = new URLSearchParams(filtersQuery);
  if (next) nextQuery.set("before", next);
  const hasFilters = Boolean(platform || niche || language);

  return (
    <section>
      <div className={ui.pageHeading}>
        <div>
          <h1 className={ui.pageTitle}>Discover posts</h1>
          <p className={ui.pageSubtitle}>Explore public posts from other creators across platforms and languages.</p>
        </div>
        <Link className={ui.btnPrimary} href="/listings#new-listing">
          <Icon name="add" size={18} /> Add a post
        </Link>
      </div>

      <form
        action="/discover"
        className={`${ui.card} mb-5 grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]`}
      >
        <ChoiceField name="platform" label="Platform" choices={platforms} defaultValue={platform ?? ""} optional />
        <ChoiceField name="niche" label="Niche" choices={niches} defaultValue={niche ?? ""} optional />
        <ChoiceField name="language" label="Language" choices={languages} defaultValue={language ?? ""} optional />
        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
          <button className={ui.btnPrimary}>Apply</button>
          {hasFilters && <Link className={ui.btnQuiet} href="/discover">Clear</Link>}
        </div>
      </form>

      {error ? (
        <p className="mb-4 rounded-xl bg-error-wash px-4 py-3 text-[0.92rem] font-semibold text-error" role="alert">
          Could not load posts. Refresh to try again.
        </p>
      ) : (
        <>
          {!posts.length && (
            <div className={`${ui.card} my-4`}>
              <h2 className="mb-1 text-xl">{hasFilters ? "No matching posts" : "No posts to discover yet"}</h2>
              <p className="mb-4 text-muted">
                {hasFilters
                  ? "Try clearing or changing your platform, niche or language filters."
                  : "Published posts from other creators will appear here. Your own posts appear under Listings."}
              </p>
              {hasFilters ? (
                <Link className={ui.btnSecondary} href="/discover">Clear filters</Link>
              ) : (
                <Link className={ui.btnSecondary} href="/listings#new-listing">
                  <Icon name="add" size={17} /> Share your first post
                </Link>
              )}
            </div>
          )}

          <ul className="m-0 grid list-none gap-3.5 p-0">
            {posts.map((post) => (
              <li key={post.id} className={ui.listCard}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-[1.06rem]">{post.title}</h3>
                  <span className={ui.pill}>{platforms[readChoice(platforms, post.platform) ?? "youtube"]}</span>
                </div>
                <p className="mt-1.5 mb-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.85rem] text-muted">
                  <span>{niches[readChoice(niches, post.niche) ?? "other"]}</span>
                  <span aria-hidden="true" className="text-field-line">·</span>
                  <span>{languages[readChoice(languages, post.language) ?? "other"]}</span>
                  {post.creator_name && (
                    <>
                      <span aria-hidden="true" className="text-field-line">·</span>
                      <span>By {post.creator_name}</span>
                    </>
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a className={ui.btnSecondary} href={post.canonical_url} target="_blank" rel="noopener noreferrer">
                    Open original post <span className="sr-only">(opens in a new tab)</span>
                    <Icon name="external" size={16} />
                  </a>
                  <Link className={`${ui.subtleLink} ml-auto`} href={`/report?listing=${post.id}`}>
                    <Icon name="flag" size={15} />
                    <span>Report</span>
                    <span className="sr-only"> {post.title}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {(cursor || next) && (
            <nav className={ui.navBack} aria-label="Discovery pages">
              {cursor && <Link className={ui.textLink} href={`/discover?${filtersQuery}`}>Back to first page</Link>}
              {next && <Link className={ui.textLink} href={`/discover?${nextQuery}`}>Next page</Link>}
            </nav>
          )}
        </>
      )}
    </section>
  );
}
