const FALLBACK_CHARACTER_WIDTH_PX = 7;

export const estimateLabelsWidthPx = (labels: string[]) =>
  Math.max(0, ...labels.map(label => label.length * FALLBACK_CHARACTER_WIDTH_PX));
