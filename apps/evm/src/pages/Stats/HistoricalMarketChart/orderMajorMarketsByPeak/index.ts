const OTHERS_THRESHOLD_DOLLARS = 50_000_000;

export const orderMajorMarketsByPeak = (peakByMarket: Map<string, number>) =>
  [...peakByMarket.entries()]
    .filter(([, peak]) => peak >= OTHERS_THRESHOLD_DOLLARS)
    .sort((entryA, entryB) => entryB[1] - entryA[1])
    .map(([market]) => market);
