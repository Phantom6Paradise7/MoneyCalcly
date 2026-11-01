// Kept apart from the chart component so importing these never pulls the chart into a bundle.

/**
 * Chart colours, validated with the dataviz palette checker (light surface): CVD ΔE 10.7,
 * normal-vision ΔE 27.5, both ≥ 3:1 against the surface. Assign in this order.
 */
export const CHART_COLORS = ["#0d9488", "#eb6834"] as const;

/** Legend + plot + x-axis. The lazy loader reserves the same height. */
export const CHART_HEIGHT = 312;
