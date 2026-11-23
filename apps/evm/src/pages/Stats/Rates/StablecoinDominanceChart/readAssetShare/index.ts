import type { Metric } from '../../../types';

export const readAssetShare = (
  asset: { supplyShare: number; borrowShare: number },
  metric: Metric,
) => (metric === 'supply' ? asset.supplyShare : asset.borrowShare);
