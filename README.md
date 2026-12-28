# PGBL Calc

PGBL Calc is a static calculator for Brazilian PGBL retirement plans. It estimates the immediate income tax benefit, the tax on redemption and the net result against a CDB 100% CDI baseline using 2026 tax rules.

The interface is in Brazilian Portuguese. The app is a single page built with React, TypeScript and Vite. It runs entirely in the browser with no backend and no data collection.

## Usage

Open the latest published release on GitHub Pages:

- Live site: https://c4i0b.github.io/pgbl-calc/
- Releases: https://github.com/c4i0b/pgbl-calc/releases/latest

Set annual taxable income, choose the Selic scenario, toggle reinvestment of the tax benefit and the inflation display. Compare the curated PGBL funds against CDB 100% CDI and optionally add a custom fund with your own fees.

The result is illustrative. It is not investment advice and does not replace the official tax return or a tax professional.

## How it works

- The tax engine applies the 2026 annual IRPF table, the annual redutor and INSS under the complete declaration only.
- Each contribution is simulated for 10+ years: annual points from 0 to 10, with the final point valued at the minimum legal holding above 10 years (10 years plus one day) in the 10% PGBL regressive band. Redemption tax applies to the full balance.
- The chart compares net result against the contribution. Because PGBL tax applies to the gross balance, the isolated PGBL line starts negative early, while CDB taxes only gains.
- Fund fees are applied geometrically. The tax benefit is optionally reinvested in CDB 100% CDI outside the PGBL from the following year.
- Tax tables, market assumptions, funds and alternatives live in `src/config`. Pure calculation code lives in `src/engine`. React views and theme tokens live in `src/ui`.
- See [docs/methodology.md](docs/methodology.md) for formulas and limits. [docs/tax-2026.md](docs/tax-2026.md) and [docs/funds.md](docs/funds.md) hold reference data and sources.

Further reading: [PGBL: Guia 2026](https://www.reddit.com/r/investimentos/comments/1y700zj/pgbl_guia_2026/) is a community guide for plain-language orientation, not an official source.

## Development

The host needs `podman`, `just` and `gh`. The toolchain, dependencies and tests run inside the tooling container built from `Containerfile`.

```sh
just image          # build pgbl-calc/tooling:dev and enable git hooks
just install        # npm ci inside the container
just dev            # Vite dev server on http://localhost:5173
just test           # offline test suite
just gate           # format, lint, typecheck, tests, invariants and build
just release plan --bump patch
```

## License

MIT, see [LICENSE](LICENSE).

Read [docs/environment.md](docs/environment.md) for the host contract, [docs/development.md](docs/development.md) for coding rules and [docs/releases.md](docs/releases.md) for the release-driven Pages deployment. The documentation index is [docs/README.md](docs/README.md).
