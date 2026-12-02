import type { Asset } from 'types';

export const sortAssetsByBorrows = (assets: Asset[]) =>
  [...assets].sort(
    (assetA, assetB) => assetB.borrowBalanceCents.comparedTo(assetA.borrowBalanceCents) ?? 0,
  );
