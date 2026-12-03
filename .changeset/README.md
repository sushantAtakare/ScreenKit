# Changesets

This folder stores [Changesets](https://github.com/changesets/changesets) for `@sush007/react-native-screenkit`.

## Workflow

1. Contributors run `yarn changeset` and describe the change (`patch`, `minor`, or `major`).
2. Maintainers run `yarn version-packages` to apply pending changesets, bump `package.json`, and update `CHANGELOG.md`.
3. Commit the version commit, create a matching `vX.Y.Z` tag, and push the tag.
4. `.github/workflows/publish.yml` publishes to npm with Trusted Publishing when that tag is pushed.

Do **not** publish from ordinary branch pushes. Do **not** use Changesets to bypass the tag-gated publish workflow.
