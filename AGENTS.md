---
description: End-to-end release rule for SOLACE Studio — always publish verified code updates to both GitHub and Vercel.
---

# SOLACE Studio — Update, GitHub & Vercel Workflow

Whenever completing a code, UI, or configuration update in this workspace (unless the user explicitly asks to keep changes local only):

1. **Verify locally first:**
   - Run `npx tsc -b` and `npm run build` and confirm zero errors.
   - Verify UI/runtime changes in the browser (`http://127.0.0.1:5173/`) before shipping.

2. **Commit and push to GitHub (`origin/main`):**
   - Stage only the intended changed files (`git add <files>`); never stage `.env*`, `.vercel/`, or secrets.
   - This repo uses `http.sslBackend = openssl` in `.git/config` to avoid Windows Schannel revocation errors during `git push`.
   - Commit with a clear message and push to `origin main` (use `BypassSandbox: true` only for the git write/push command if the sandbox restricts `.git` locks or network egress).

3. **Deploy and verify on Vercel (`https://solace-studio-alpha.vercel.app/`):**
   - Because `solace-studio` (`prj_ffWjp2S220oW3d8G06ofx7Q8WBNs`) is not auto-linked to GitHub webhooks in `get_git_deployment_context`, always trigger a production deployment after pushing to GitHub using the `vercel-plugin_vercel` MCP `create_deployment` tool:
     - `teamId`: `team_35V79zrSJoJNK4aOLAFvqGHV`
     - `project`: `prj_ffWjp2S220oW3d8G06ofx7Q8WBNs`
     - `name`: `solace-studio`
     - `target`: `production`
     - `forceNew`: `"1"`
     - `gitSource`: `{ type: "github", org: "Micwho-dev", repo: "solace-studio", ref: "main", sha: "<pushed-commit-sha>" }`
   - Check `get_deployment` until `readyState === "READY"` and confirm the production alias `solace-studio-alpha.vercel.app` is active with no `aliasError`.
