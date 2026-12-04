# Hosting plan

Proposed on 3 December 2026. Use the supplied Supabase project `ohcajylxhddnshsizeyd` for PostgreSQL, Auth and the Data API. Use Oracle Cloud Infrastructure (OCI) Always Free services where they fit the pilot and the tenancy has capacity. Keep the local Supabase stack for development and CI.

| Workload | Proposed service | Free-tier fit |
| --- | --- | --- |
| Next.js app and background jobs | OCI Ampere A1 Flex VM with HTTPS reverse proxy | Oracle documents 1,500 OCPU-hours and 9,000 GB-hours a month, equivalent to 2 OCPUs and 12 GB RAM. Check home-region capacity and plan for possible idle VM reclamation. [OCI Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) |
| PostgreSQL, Auth and Data API | Existing hosted Supabase project | Keeps the tested PostgreSQL migrations, Supabase Auth and row-level security together. Check the project's billing and quotas in its dashboard. [Supabase API setup](https://supabase.com/docs/guides/api/creating-routes) |
| Magic links and transactional emails | OCI Email Delivery as Supabase custom SMTP | Oracle documents up to 3,000 emails per month for Always Free tenancies. Verify the sender and test a sign-in using an address outside the Supabase project team. [Oracle service description](https://www.oracle.com/contracts/docs/paas_iaas_universal_credits_3940775.pdf#page=233), [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp) |
| App disk | OCI boot volume | Oracle documents 200 GB combined boot and block storage in the home region. [OCI Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm#blockstorage) |
| Backup exports and future uploads | Private OCI Object Storage | The Always Free-only allowance is 20 GB combined storage and 50,000 requests per month. Test a database export and restore before relying on it. VM backups cover the app disk and do not back up hosted Supabase. [OCI Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) |

If keeping PostgreSQL on Oracle infrastructure becomes a requirement, evaluate self-hosted Supabase on OCI to preserve the PostgreSQL and Auth stack. That route puts upgrades, secrets, backup, restore and availability under project operations. OCI's managed PostgreSQL service has compute and storage charges. Oracle Autonomous AI Database uses a different database engine and would require a redesign of the current data and auth integration. [Supabase self-hosting](https://supabase.com/docs/guides/self-hosting), [OCI PostgreSQL billing](https://docs.oracle.com/en-us/iaas/Content/postgresql/billing.htm)

## Activation

On 4 December 2026, hosted Supabase reached migration `20261203000600`. Public signup is disabled, the Email provider remains enabled and anonymous reads of pilot tables are denied. The app host, public HTTPS callback, hosted invitation template and verified SMTP sender are pending.

1. Confirm the linked Supabase project is the intended hosted environment and inspect its remote migration history. Apply repository migrations after reviewing the pending changes. The project URL alone gives neither a runtime API key nor migration access.
2. Set the hosted `SUPABASE_URL` and matching `SUPABASE_PUBLISHABLE_KEY` in the deployment environment. Use separate local credentials for local development. Set `APP_ORIGIN` to the deployed HTTPS origin and allow its `/auth/callback` in Supabase Auth.
3. Provision an Always Free-eligible OCI VM in the tenancy's home region once console access and capacity are available. Verify the Arm build, HTTPS, restart behaviour and deployment recovery.
4. Configure OCI SMTP in the Supabase dashboard using a verified sender. Store SMTP credentials in the provider configuration. Verify delivery and the complete login flow end to end.
5. Confirm console quotas before enabling any additional OCI service. Use free quotas for actual app requirements and check cost exposure before enabling paid features.

## OCI deployment runbook

The repository includes a standalone Next.js Docker image and a Compose stack with Caddy. Hosted Supabase remains the database and authentication backend. The app receives its runtime configuration from the deployment environment.

1. Create an Always Free-eligible Ampere A1 VM with a supported Arm Linux image in the OCI home region. Use an SSH key and limit SSH ingress to the operator's source IP range. Open TCP 80 and 443 on the OCI network and host firewall. Keep the app's internal port 3000 on the Compose network.
2. Point an existing domain or subdomain at the VM and install Docker with the Compose plugin. Copy the project to the VM, copy `deploy/oci.env.example` to `deploy/oci.env`, and fill in the public hostname and hosted publishable key. Compose enables `APP_INVITE_ONLY` by default. Complete the [hosted Auth and invite settings](20-pilot-readiness.md#invite-only-configuration) before publishing the beta. Keep this file outside version control. Run `docker compose --env-file deploy/oci.env up -d --build`. Caddy provisions HTTPS after DNS resolves and the public ports are reachable. [Caddy HTTPS](https://caddyserver.com/docs/automatic-https)
3. Set the Supabase Auth Site URL to the public HTTPS origin and add the exact `https://<app-domain>/auth/callback` to the allowed redirects. Keep the app domain and the Supabase callback settings aligned.
4. In OCI Email Delivery, confirm regional quota, configure an approved sender and publish the domain's required email authentication records. Generate SMTP credentials and use the regional SMTP endpoint with TLS in Supabase custom SMTP settings. [OCI SMTP setup](https://docs.oracle.com/en-us/iaas/Content/Email/Reference/gettingstarted_topic-Configure_the_SMTP_connection.htm), [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
5. Check Compose health, open the HTTPS homepage, and test a magic link using an authorized pilot email. Confirm an authenticated request to `/api/v1/me` returns 200 and returns 401 after sign-out. Record the deployed revision before accepting pilot users.
