# Social platform rollout

Proposed on 3 December 2026 for the India-first mobile web pilot. Start with **three public-link platforms** and track **12 candidates** overall. Each provider has independent settings for link listing, account linking and rewards. A platform can support public links while its other capabilities remain disabled.

| Platform | Proposed rollout | Integration assessment |
| --- | --- | --- |
| Instagram | Pilot public links | Posts and Reels. Prototype optional professional account linking with Instagram Login. [Meta](https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/) |
| Facebook | Pilot public links | Public Page posts and Reels. Evaluate Facebook Login for Business if consenting Page owners need to connect their Page. [Meta](https://developers.facebook.com/docs/business-management-apis/2tier-bm-solution/pre-app-review-development/) |
| YouTube | Pilot public links | Videos and Shorts. Apply YouTube's fake engagement policy. Keep external engagement rewards disabled. [YouTube](https://support.google.com/youtube/answer/3399767) |
| Snapchat | Next public-link candidate | Test stable public Spotlight links on mobile. Login Kit and Public Profile API are options for separate account and profile features. [Snap](https://developers.snap.com/marketing-api/Public-Profile-API/GetStarted) |
| Threads | Next public-link candidate | Test public post URLs. Assess account linking separately. |
| LinkedIn | Next public-link candidate | Test public posts without a viewer session. If company Page features are needed, evaluate Community Management access. [LinkedIn](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview) |
| Pinterest | Backlog | Evaluate public Pin links and whether they fit the pilot niches. |
| Reddit | Backlog | Evaluate public post URLs and community rules before onboarding any communities. |
| X | Backlog | Evaluate public links. Keep engagement exchange disabled under X's authenticity policy. [X](https://help.x.com/en/rules-and-policies/authenticity) |
| TikTok | Hold for India pilot | India issued a blocking order in 2020. Confirm current availability and regional compliance before scheduling a rollout. Login Kit and Display API can support consenting profile and video display where available. [PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1635206), [TikTok](https://developers.tiktok.com/docs/en/display-api-get-started/) |
| Moj | India expansion candidate | Validate stable public video URLs and creator demand before estimating an integration. |
| ShareChat | India expansion candidate | Validate stable public post URLs and language coverage before estimating an integration. |

Backlog and expansion entries scope public-link discovery. Schedule API research when a specific feature needs access and its intended use can be assessed.

## Enablement criteria

1. Test representative public content on mobile, including valid posts, malformed URLs, unsupported hosts and posts that become private or disappear. Use an HTTPS host and path allowlist. Accept links that can be canonicalized locally. Handle share links requiring network redirects by asking for the canonical URL.
2. Provide a reporting and takedown path. Track broken links from member reports during the pilot. External pages open on their originating platform.
3. For account linking, record provider scopes, account types, consent, token lifecycle and required approvals. Validate disconnect and deletion before expanding the cohort.
4. For rewards, record the platform's permission for the exact incentive, an authorized way to attribute each action, deduplication and an owner-approved funding rule. All 12 start with external rewards disabled. Aggregate counts and member screenshots do not establish individual action eligibility. If the model cannot support external rewards, bring in-app feedback rewards to the owner as a separate product decision.
