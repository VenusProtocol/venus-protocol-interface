import { estimateLabelsWidthPx } from '../estimateLabelsWidthPx';

export const measureLabelsWidthPx = (labels: string[]) => {
  if (typeof OffscreenCanvas === 'undefined') {
    return estimateLabelsWidthPx(labels);
  }

  const context = new OffscreenCanvas(1, 1).getContext('2d');

  if (!context) {
    return estimateLabelsWidthPx(labels);
  }

  context.font = `12px ${getComputedStyle(document.body).fontFamily}`;

  return Math.ceil(Math.max(0, ...labels.map(label => context.measureText(label).width)));
};
