# 0007 Static chart and card picker on mobile

## Context

On phones the chart is much narrower than the desktop viewBox, so tooltip overlays cover the plot and touch handling competes with page scroll. The collapsed fund summary also wrapped into a narrow column because row grid areas leaked into its layout, and expanded options showed partial borders from the desktop list styling.

## Decision

- Treat a viewport up to 640px wide or a coarse primary pointer as mobile. Read both with matchMedia through a reusable hook and ignore touch pointer events everywhere.
- Keep the chart static on mobile with no tooltip, guide, active markers, focus target or keyboard readout. Desktop hover and keyboard interaction stay unchanged.
- Use four x-axis ticks and compact axis labels on narrow viewports so chart labels remain readable without overlap.
- Stack the fund summary as full-width fund info above a figures-and-action row, keep the button vertically centered on desktop, and render expanded options as bordered cards with aligned ANBIMA links on mobile.
- Remove the redundant hero fund pill because the picker summary already names the selected fund.

## Rejected alternatives

- Hiding the tooltip with CSS only would still expose focus and keyboard state on mobile.
- Keeping touch tooltips would cover most of the phone chart and fight vertical scrolling.
- Detecting mobile from the user agent would miss coarse-pointer tablets and touch laptops.

## Consequences

Mobile charts are read-only and scroll cleanly. Desktop keeps the interactive readout. The picker summary and expanded cards share one layout model below 640px while desktop spacing stays the same.
