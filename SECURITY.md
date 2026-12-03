# Security policy

## Supported versions

Security fixes are applied on the latest published release of `@sush007/react-native-screenkit` on npm. Older versions may not receive backports unless explicitly noted in a release.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

1. Prefer GitHub **Private vulnerability reporting** if it is enabled for this repository:
   `https://github.com/sushantAtakare/ScreenKit/security/advisories/new`
2. Otherwise email the maintainer listed in `package.json` (`sushantatakare9@gmail.com`) with:
   - a description of the issue
   - impact and affected versions
   - reproduction steps or a proof of concept
   - any suggested fix

You should receive an acknowledgement when the report is received. Please allow reasonable time for investigation before any public disclosure.

## Dependabot

### Version updates (configured in-repo)

[`.github/dependabot.yml`](.github/dependabot.yml) schedules weekly Dependabot **version update** PRs for:

- **npm / Yarn** dependencies at the repository root (Yarn 4 lockfile)
- **GitHub Actions** used by workflows under `.github/workflows/`

These PRs still go through normal review and CI. They do not publish to npm.

### Security updates (GitHub setting — manual)

Dependabot **security updates** (automatic PRs for known vulnerable dependencies) are controlled in GitHub repository settings, not by `dependabot.yml`.

To enable them in the GitHub UI:

1. Open **Settings → Code security and analysis** (or **Settings → Advanced Security**, depending on the GitHub UI version)
2. Enable **Dependabot alerts**
3. Enable **Dependabot security updates**

Creating or merging this file does **not** turn those toggles on.

## GitHub Actions least privilege

Existing workflows pin permissions explicitly:

| Workflow | Permissions | Notes |
| -------- | ----------- | ----- |
| `CI` | `contents: read` | Quality, Android, and iOS jobs |
| `CodeQL` | workflow `contents: read`; job also `actions: read`, `security-events: write` | Needed to upload CodeQL results |
| `Publish Package` | `contents: read`, `id-token: write` | OIDC Trusted Publishing only on `v*` tags |

No workflow uses a long-lived `NPM_TOKEN`.

## npm Trusted Publishing

Package publishes happen only from [`.github/workflows/publish.yml`](.github/workflows/publish.yml) when a `v*` tag is pushed. The workflow:

- validates that the tag matches `package.json`
- runs typecheck, lint, tests, and Bob build
- publishes with `npm publish --access public` using GitHub Actions OIDC (`id-token: write`)

Configure the corresponding Trusted Publisher on npmjs.com for `@sush007/react-native-screenkit` against this GitHub repository and workflow. Ordinary pushes to branches do not publish.

## Branch protection

Recommended `main` protection rules (pull requests, required CI checks, conversation resolution, no force-push/deletion) are documented in [`.github/BRANCH_PROTECTION.md`](.github/BRANCH_PROTECTION.md). Those rules must be applied manually in GitHub Settings.
