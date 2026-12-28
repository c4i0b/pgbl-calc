# 0003 Release-driven GitHub Pages deployment

## Context

The project is public and static. Users should access a stable site that always matches the latest published release, while `main` can move ahead without deploying unfinished changes.

## Decision

- Use GitHub Releases with semver tags `vX.Y.Z` as the publishing boundary.
- Deploy to GitHub Pages from a workflow triggered by `release: published`, with manual `workflow_dispatch` reserved for redeploying the latest release.
- Check out the release tag, build with `VITE_BASE_PATH` set to the project Pages base and deploy with the official Pages actions.
- Run the repository gate in CI on pull requests and pushes to `main`.
- Keep `gh` and release credentials host-side. Publish runs on the host with `PROJECT_DIRECT=1` so the keyring stays available.

## Rejected alternatives

- Deploy every push to `main`: exposes unreleased code and removes the release boundary.
- Publish to a `gh-pages` branch by manual push: duplicates build state and bypasses the exact-SHA gate.
- Deploy from a custom server: unnecessary for a static single-page app with no backend.

## Consequences

Merging to `main` validates but does not publish. Only a verified release publishes. The site URL is `https://c4i0b.github.io/pgbl-calc/`. A broken release is fixed forward with a new patch version because published tags are immutable.
