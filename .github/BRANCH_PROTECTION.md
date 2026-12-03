# Branch protection for `main` (manual GitHub setup)

These settings live in **GitHub repository settings**, not in git. Creating this file does **not** enable protection. A repository admin must apply them in the GitHub UI.

Do not use the GitHub API or change remote settings unless you have explicit authorization.

## Current branches (local inspection)

- Default / protected candidate: `main`
- Development branch observed: `sushant_dev`
- CI runs on pull requests to `main`, and on pushes to `main` and `sushant_dev`
- Publish runs only on `v*` tags (Trusted Publishing)

## Recommended rules for `main`

Open **Settings → Rules → Rulesets** (preferred) or **Settings → Branches → Branch protection rules**, then create a rule targeting `main`.

### Required

1. **Require a pull request before merging**
   - Require at least **1** approving review
   - Require review from **Code Owners** (uses [`.github/CODEOWNERS`](./CODEOWNERS))
   - **Dismiss stale pull request approvals** when new commits are pushed
   - **Require conversation resolution before merging**

2. **Require status checks to pass before merging**
   - Enable **Require branches to be up to date before merging** (recommended)
   - Require these checks (exact job names from [`.github/workflows/ci.yml`](./workflows/ci.yml)):
     - `Typecheck, lint, test, and build (rn-0.88.0)`
     - `Android example debug build`
     - `iOS example simulator build`
   - Optional but recommended after CodeQL has run at least once:
     - `Analyze (javascript-typescript)`

3. **Restrict force pushes**
   - Block force pushes to `main`

4. **Restrict deletions**
   - Block deletion of `main`

5. **Do not allow unnecessary bypasses**
   - Do **not** enable “Allow specified actors to bypass…” unless there is a documented emergency process
   - Prefer admin enforcement so administrators cannot silently bypass required reviews/checks
   - Keep the repository’s merge queue / auto-merge policies aligned with required checks

### Recommended extras

- Restrict who can push to matching branches (admins / maintainers only)
- Require linear history **or** allow merge commits intentionally — pick one policy and stick to it
- Do **not** require the Publish workflow on PRs; it is tag-triggered only

## Manual UI path (Rulesets)

1. Go to `https://github.com/sushantAtakare/ScreenKit/settings/rules`
2. Click **New ruleset** → **New branch ruleset**
3. Name: `Protect main`
4. Enforcement status: **Active**
5. Target branches: include `main` (or `refs/heads/main`)
6. Enable the options listed above and save

## After enabling

- Open a test PR and confirm the three CI checks (plus CodeQL if required) appear as required
- Confirm direct pushes to `main` are blocked for non-exempt actors
- Confirm force-push and branch deletion are denied
