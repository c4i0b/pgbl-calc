# Releases and deployment

The repository ships a static site from `dist/` and deploys the latest published GitHub Release to GitHub Pages. The release flow follows the release skill: plan, prepare and publish with a fail-closed gate.

## Release flow

1. Move user-visible changes into `## [Unreleased]` in `CHANGELOG.md` before preparing a release. Wording is human, keep-a-changelog style.
2. Run `just release plan --bump minor` (or `patch`, `major`, `X.Y.Z`) and read the JSON state. The agent chooses the bump from user-visible impact.
3. Run `just release prepare --bump X.Y.Z`. The script updates `package.json` and `package-lock.json`, dates the changelog section and creates `release: vX.Y.Z`. Re-open `## [Unreleased]` for the next cycle.
4. Push the release commit to `main` and wait for the change gate to pass on that exact commit.
5. Run `PROJECT_DIRECT=1 just release publish --bump X.Y.Z --yes` on the host with `gh` credentials. Publish requires a clean tree, absent tag, changelog section, release commit at HEAD and green CI on that SHA. It creates and pushes the annotated tag, creates the GitHub Release using the changelog section as notes, then verifies the release.

`release.py` requires `gh` on the host and is run direct with `PROJECT_DIRECT=1` from the host so the keyring stays host-side. The script lives in `tools/release.py`. Never retag or rewrite published history. Fix forward with a new patch version.

## Pages deployment

The deploy workflow triggers on `release: published` and on manual `workflow_dispatch`. It checks out the latest release tag, builds with the Pages base path and deploys the artifact through the official Pages actions. Required permissions are `contents: read`, `pages: write` and `id-token: write`, with a `github-pages` environment and a concurrency group that does not cancel an in-flight deployment.

The build reads `VITE_BASE_PATH` to set the Vite base. Local builds default to `./`, which works from any subpath. Pages builds set the project page base, for example `/pgbl-calc/`, in the deploy workflow.

CI runs the same gate as the pre-commit hook on pull requests and pushes to `main`. The deploy workflow only ships a published release, so merging to `main` does not deploy unreleased code.

## One-time repository setup

- Pages source is GitHub Actions (`build_type=workflow`).
- The `github-pages` environment allows the `main` branch and `v*` tags.
- The `release-tags` ruleset blocks deletion, update and non-fast-forward on `v*`.
- Immutable releases are enabled.

## Manual redeploy

`gh workflow run deploy-pages.yml` resolves the latest published release and redeploys it. `gh run list --workflow deploy-pages.yml --limit 5` confirms the run.

## Verification

1. Confirm the release page and tag exist with `gh release view`.
2. Confirm the deploy workflow run for the release concludes success with `gh run list --workflow deploy-pages.yml`.
3. Open the Pages URL and check the rendered app, the CSS assets and the comparison interaction.
