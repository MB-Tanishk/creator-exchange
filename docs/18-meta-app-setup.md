# Meta developer app setup

Proposed purpose is optional Instagram professional-account linking and, if separately needed, Facebook Page linking. Public Instagram and Facebook links in discovery can launch without OAuth. Creator Exchange sign-in uses Supabase Auth under the proposed stack. [Meta developer documentation](https://developers.facebook.com/docs)

## Before creating the app

- Assign a project-controlled Meta developer account owner and backup administrator. Prepare the app display name, support contact and website domain.
- Prepare a public privacy policy and data-deletion instructions or callback as required by the selected use case. Explain what account data the integration uses, its retention and how to disconnect.
- Choose the first feature to test. Start with the Instagram API with Instagram Login to connect a consenting Business or Creator account and read its basic identity. This route supports professional Instagram accounts without a linked Facebook Page. Evaluate Facebook Login for Business separately if the project needs authorized Facebook Page access. [Instagram API changelog](https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/), [Facebook business setup](https://developers.facebook.com/docs/business-management-apis/2tier-bm-solution/pre-app-review-development/)

## Development setup

1. Open the [Meta App Dashboard](https://developers.facebook.com/apps/) and choose **Create App**. Select the current use case for the first feature and associate the project business portfolio if required. Record the selected use case and app owner.
2. In the selected product's settings, configure the exact staging HTTPS callback, for example `https://staging.<domain>/api/integrations/meta/instagram/callback`. Configure disconnect, deauthorization and data-deletion URLs according to the product's requirements. Use a separate production app and credentials before public rollout.
3. Keep the app in Development Mode and assign roles to the people testing with a consenting professional Instagram account or Facebook Page. Record the app ID in deployment config. Store app secrets and OAuth tokens server-side, restrict access, and redact them from logs. [Meta development cycles](https://developers.facebook.com/docs/apps/managing-development-cycle)
4. Bind the OAuth request to the signed-in Creator Exchange member with single-use state. Exchange the code server-side. Request only the scope used by the feature, verify the provider account identity on the server and prevent the same provider identity from being linked to two members. Store the provider account ID and connection status. Retain tokens only for features that need ongoing access.
5. Test consent, denied consent, invalid or replayed state, duplicate linking, expired access, disconnect and deletion. Verify that unlinking removes local provider credentials and stops scheduled provider access.

## Review and release

Document each requested permission with a corresponding UI action and its data use. Follow the dashboard requirements for App Review, advanced access and business verification when applicable. Prepare reviewer instructions, test access and a screencast that demonstrates consent, the data shown and disconnect. Run the same tests using the production configuration before opening the connection feature to the pilot. [Meta App Review guidance](https://developers.facebook.com/docs/business-management-apis/2tier-bm-solution/pre-app-review-development/)

Optional account linking establishes access to a consenting account or Page. Any proposed reward requires its own platform policy and action-level verification approval under [D-04](16-decision-log.md).
