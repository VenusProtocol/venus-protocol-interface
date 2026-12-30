// The API accepts only steps of 0.01
export const convertDrawdownPercentageToRatio = (drawdownPercentage: number) =>
  Number((drawdownPercentage / 100).toFixed(2));
