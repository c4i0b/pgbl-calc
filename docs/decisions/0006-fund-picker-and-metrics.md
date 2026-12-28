# 0006 Collapsible fund picker and three metric cards

## Context

The fund comparison lived below the chart as a full card, so changing the fund required scrolling past results and the comparison did not read as the first input. The metric row also repeated fund fees that are already visible in the fund selector and hero summary.

## Decision

- Move fund selection inside the result card, directly above the chart.
- Render it as a collapsed summary bar that shows the selected fund, manager, administration fee, ranking, net value and advantage versus CDB, plus an explicit "Trocar fundo" action.
- Expand to the full ranked list on click or keyboard activation. Selecting a fund updates all results and collapses the panel. Escape closes it.
- Keep CDB 100% CDI as a non-selectable reference row.
- Remove the administration fee metric card. Keep three metric cards: tax benefit, redemption tax and CDB break-even, in a three-column grid.

## Rejected alternatives

- Standalone comparison card above the hero: pushes the result down when expanded and competes with the headline.
- Dropdown overlay over the chart: hides the comparison context and adds dismissal complexity.
- Replacing the fee card with another metric: duplicates the hero or adds a second break-even concept.

## Consequences

The first interactive control on the result side is the fund choice, and the chart stays immediately below it. Fees remain visible in the picker summary and expanded rows. The metric row has less density and more room per card.
