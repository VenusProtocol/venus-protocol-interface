const POOL_LABEL_PATTERN = /^(.+?) (\(.+\))$/;

export interface SplitMarketLabelInput {
  label: string;
  isWrapped: boolean;
}

export const splitMarketLabel = ({ label, isWrapped }: SplitMarketLabelInput) => {
  const poolLabelMatch = isWrapped ? POOL_LABEL_PATTERN.exec(label) : undefined;

  return poolLabelMatch ? [poolLabelMatch[1], poolLabelMatch[2]] : [label];
};
