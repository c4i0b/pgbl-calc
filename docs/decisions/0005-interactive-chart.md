# 0005 Interactive chart and series roles

## Context

The chart was static and the isolated PGBL line held the primary solid style. Readers could not inspect intermediate years, and the reinvested total is the figure users compare against CDB first.

## Decision

- Keep a custom inline SVG and implement interaction with pointer events and React state. Do not add a chart dependency.
- Show a hover, touch and keyboard readout with a vertical guide, active point markers and an HTML tooltip with year, series labels, net result and net balance. Snap to the nearest year and clamp the edge years.
- Order and style the series as follows when the refund is reinvested: PGBL reinvestindo restituição em CDB 100% CDI first with the solid accent line and marker, PGBL líquido second with the dashed accent line and hollow marker, and CDB 100% CDI third with the blue dashed line. Hide the first series when the benefit reinvestment toggle is off.
- Support keyboard navigation with arrows, Home, End and Escape, expose an accessible label and live status text, and keep visual tooltips hidden from the accessibility tree.
- Keep geometry and formatting decisions in pure helpers with unit tests.

## Rejected alternatives

- A chart library would add a dependency and a second styling model for eleven points and three series.
- Canvas would break CSS token styling and SVG accessibility.
- Updating a live region on pointer move would be noisy because the board is already an aria-live region.

## Consequences

The bundle and test stack stay unchanged. Series semantics live in one helper and are pinned by unit tests. Pointer and keyboard behavior can be tested in jsdom without real layout.
