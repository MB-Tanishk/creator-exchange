# Feature specification

## Post listings

A member submits the public URL of an already-published post. Store the canonical URL, platform, owner, optional title and timestamps. Discovery surfaces active listings from other members. Proposed states are DRAFT, ACTIVE, PAUSED, REMOVED and EXPIRED. Publication has no separate debit under the current interpretation. The posting balance or reserve requirement is open.

## Engagement tasks

Users open the original post to perform a supported task. Initial types are LIKE and SHARE, each worth 2 points after eligibility is established. Comments and other tasks can be added after their rewards and eligibility rules are approved. Capture a task claim separately from its reward. Proposed claim states are PENDING, ACCEPTED and REJECTED. Approving a claim and transferring the reward from the post owner to the participant are atomic. Declining a claim issues zero points. Block self-rewards and repeated payment for the same underlying action. Define supported platform actions, verification and deduplication before enabling rewards.

Show accepted task counts and points awarded as internal records. Track external metrics separately if they are available through authorized means.

## Local discovery build

Verified active members can publish a public-link listing, pause or resume it, or remove it permanently. The first supported formats are Instagram posts and Reels, Facebook public posts with a canonical owner path and Reels, and YouTube videos and Shorts. The app normalizes links locally and checks the host and path. It does not fetch the original post to determine whether the network currently serves it publicly. A member can submit each canonical URL once.

Members choose a niche and language on their profile and each listing. Profiles default to private. Opting in shows the creator's display name to other members in discovery. Discovery filters active listings from other verified, active members by platform, niche and language. Members can publish immediately or save a private draft to publish later. Published listings can be paused, resumed or removed. Removed listings cannot return to discovery.

Members can report another member's active listing once with a reason and optional details. An active admin or super admin can dismiss the report or remove the listing. The moderation decision requires a reason and is audited.
