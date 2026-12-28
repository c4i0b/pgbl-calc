# Environment

The repository runs its toolchain inside a disposable container. The host provides `podman`, `just` and `gh` only.

## Tooling container

- Image: `pgbl-calc/tooling:dev`, built from `Containerfile`.
- Base: `cgr.dev/chainguard/wolfi-base:latest` with Node.js, npm, git, bash and Python 3.
- Service: `tooling` in `compose.yml`, rootless `0:0`, working directory `/work`, repo bind-mounted with `:z`, ephemeral `HOME=/tmp`.
- Dependencies: `package-lock.json` is the source of truth. `just install` runs `npm ci` inside the container.

## Host contract

The host needs `podman` and `just`. The `runner` variable in `justfile` prefixes every command with `podman compose run --rm tooling`. Setting `PROJECT_DIRECT=1` runs the same commands directly, which is how CI executes them.

## Commands

| Command      | Purpose                                        |
| ------------ | ---------------------------------------------- |
| `just image` | Build the tooling image and enable `.githooks` |
| `just shell` | Interactive shell in the container             |
| `just dev`   | Vite dev server on localhost:5173              |
| `just test`  | Offline test suite                             |
| `just gate`  | Full pre-commit gate                           |
| `just check` | Docs, boundaries and invariants                |

The gate sequence lives in `tools/gate` and is the only definition of a green tree.

## Git hooks

`.githooks/pre-commit` runs `tools/pre-commit` directly when invoked inside the container. On the host it delegates to `just hook`, which starts the tooling container. `just image` sets `core.hooksPath` to `.githooks`.
