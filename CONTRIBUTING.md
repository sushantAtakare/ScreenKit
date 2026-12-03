# Contributing

Contributions are always welcome, no matter how large or small!

We want this community to be friendly and respectful to each other. Please follow it in all your interactions with the project. Before contributing, please read the [code of conduct](./CODE_OF_CONDUCT.md).

## Development workflow

This project is a monorepo managed using [Yarn workspaces](https://yarnpkg.com/features/workspaces). It contains the following packages:

- The library package in the root directory.
- An example app in the `example/` directory.

To get started with the project, make sure you have the correct version of [Node.js](https://nodejs.org/) installed. See the [`.nvmrc`](./.nvmrc) file for the version used in this project.

Run `yarn` in the root directory to install the required dependencies for each package:

```sh
yarn
```

> Since the project relies on Yarn workspaces, you cannot use [`npm`](https://github.com/npm/cli) for development without manually migrating.

The [example app](/example/) demonstrates usage of the library. You need to run it to test any changes you make.

It is configured to use the local version of the library, so any changes you make to the library's source code will be reflected in the example app. Changes to the library's JavaScript code will be reflected in the example app without a rebuild, but native code changes will require a rebuild of the example app.

You can use various commands from the root directory to work with the project.

To start the packager:

```sh
yarn example start
```

To run the example app on Android:

```sh
yarn example android
```

To run the example app on iOS:

```sh
yarn example ios
```

To run the example app on Web:

```sh
yarn example web
```

Make sure your code passes TypeScript:

```sh
yarn typecheck
```

To check for linting errors, run the following:

```sh
yarn lint
```

To fix formatting errors, run the following:

```sh
yarn lint --fix
```

Remember to add tests for your change if possible. Run the unit tests by:

```sh
yarn test
```


### Commit message convention

We follow the [conventional commits specification](https://www.conventionalcommits.org/en) for our commit messages:

- `fix`: bug fixes, e.g. fix crash due to deprecated method.
- `feat`: new features, e.g. add new method to the module.
- `refactor`: code refactor, e.g. migrate from class components to hooks.
- `docs`: changes into documentation, e.g. add usage example for the module.
- `test`: adding or updating tests, e.g. add integration tests using detox.
- `chore`: tooling changes, e.g. change CI config.

Our pre-commit hooks verify that your commit message matches this format when committing.


### Versioning with Changesets

We use [Changesets](https://github.com/changesets/changesets) to manage versions and changelog entries for `@sush007/react-native-screenkit`. Publishing to npm is **not** done by Changesets or by ordinary branch pushes. Releases publish only when a matching `v*` Git tag is pushed and [`.github/workflows/publish.yml`](./.github/workflows/publish.yml) runs npm Trusted Publishing (OIDC).

#### For contributors

When your PR should affect the next published version, add a changeset:

```sh
yarn changeset
```

Choose `patch`, `minor`, or `major` for `@sush007/react-native-screenkit`, write a short summary, and commit the generated file under `.changeset/`. Documentation-only or tooling-only changes that should not bump the package can omit a changeset.

The example app (`react-native-screenkit-example`) is ignored by Changesets and is never published.

#### For maintainers (release)

1. Ensure pending changesets describe the release and CI is green on `main`.
2. Apply versions and regenerate `CHANGELOG.md` (does **not** publish):

```sh
yarn version-packages
```

3. Review the bumped `package.json` version and `CHANGELOG.md`, then commit:

```sh
git add package.json CHANGELOG.md .changeset
git commit -m "chore: release vX.Y.Z"
```

4. Create and push a tag that matches `package.json` (for example version `0.2.0` → tag `v0.2.0`):

```sh
git tag vX.Y.Z
git push origin main
git push origin vX.Y.Z
```

5. Confirm the **Publish Package** GitHub Action succeeds. It validates the tag against `package.json`, runs typecheck/lint/test/Bob build, then runs `npm publish --access public` with Trusted Publishing. No `NPM_TOKEN` is used.

Do **not** run `npm publish` locally for routine releases. Do **not** add a workflow that publishes on every push to `main`.


### Scripts

The `package.json` file contains various scripts for common tasks:

- `yarn`: setup project by installing dependencies.
- `yarn typecheck`: type-check files with TypeScript.
- `yarn lint`: lint files with [ESLint](https://eslint.org/).
- `yarn test`: run unit tests with [Jest](https://jestjs.io/).
- `yarn changeset`: create a new changeset for the library package.
- `yarn version-packages`: apply pending changesets (bump version + changelog).
- `yarn example start`: start the Metro server for the example app.
- `yarn example android`: run the example app on Android.
- `yarn example ios`: run the example app on iOS.
- `yarn example web`: run the example app on Web.
- `yarn example build:web`: build the example app for Web.

### Sending a pull request

> **Working on your first pull request?** You can learn how from this _free_ series: [How to Contribute to an Open Source Project on GitHub](https://app.egghead.io/playlists/how-to-contribute-to-an-open-source-project-on-github).

When you're sending a pull request:

- Prefer small pull requests focused on one change.
- Verify that linters and tests are passing.
- Review the documentation to make sure it looks good.
- Follow the pull request template when opening a pull request.
- For pull requests that change the API or implementation, discuss with maintainers first by opening an issue.
- Add a Changeset when the change should bump `@sush007/react-native-screenkit`.

### Repository governance (manual GitHub settings)

In-repo files prepare governance; an admin must still configure GitHub:

- Branch protection for `main`: [`.github/BRANCH_PROTECTION.md`](.github/BRANCH_PROTECTION.md)
- Default code owner: [`.github/CODEOWNERS`](.github/CODEOWNERS) (`@sushantAtakare`)
- Security reporting, Dependabot security updates, and Trusted Publishing notes: [`SECURITY.md`](SECURITY.md)

Recommended required status checks on `main`:

- `Typecheck, lint, test, and build (rn-0.88.0)`
- `Android example debug build`
- `iOS example simulator build`
