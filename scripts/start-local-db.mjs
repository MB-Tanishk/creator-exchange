import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";

// Hosted project links cache remote image tags under supabase/.temp.
// Keep the local configuration separate and retain bind-mounted email templates.
const workdir = resolve(".local-supabase");
mkdirSync(workdir, { recursive: true, mode: 0o700 });
cpSync("supabase", join(workdir, "supabase"), {
  recursive: true,
  filter: (path) => ![".temp", ".branches"].includes(basename(path)),
});

const excluded = "realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor";
const result = spawnSync("supabase", ["--workdir", workdir, "start", "--exclude", excluded, ...process.argv.slice(2)], {
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
