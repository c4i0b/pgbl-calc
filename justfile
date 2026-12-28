set positional-arguments

direct := env("PROJECT_DIRECT", "0")
runner := if direct == "1" { "" } else { "podman compose run --rm tooling" }

# Build the tooling image and enable the repository git hooks.
image:
    podman compose build
    git config core.hooksPath .githooks

# Install dependencies from the lockfile inside the tooling container.
install:
    {{ runner }} npm ci

# Open an interactive shell inside the tooling container.
shell:
    {{ runner }} bash

# Format source and docs.
fmt:
    {{ runner }} npm run format

# Check formatting without writing.
fmt-check:
    {{ runner }} npm run format:check

# Run ESLint.
lint:
    {{ runner }} npm run lint

# Run TypeScript without emit.
typecheck:
    {{ runner }} npm run typecheck

# Run the offline test suite.
test:
    {{ runner }} npm test -- --run

# Build the static app.
build:
    {{ runner }} npm run build

# Check docs, boundaries and file-size invariants.
check:
    {{ runner }} node tools/check-invariants.mjs

# Run the full pre-commit gate.
gate:
    {{ runner }} bash tools/gate

# Hook entrypoint used by .githooks/pre-commit.
hook:
    {{ runner }} bash tools/pre-commit

# Run the Vite dev server on localhost:5173.
dev:
    podman compose run --rm --service-ports tooling npm run dev -- --host 0.0.0.0

# Plan, prepare or publish a release. Publish runs on the host with PROJECT_DIRECT=1.
release *args:
    {{ runner }} python3 tools/release.py "$@"
