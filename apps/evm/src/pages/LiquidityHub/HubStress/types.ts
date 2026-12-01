import type { ApiLiquidityHubStressPoint } from 'clients/api';

export interface StressRow {
  id: string;
  resourceName: string;
  yieldGroupNameTranslationKey?: string;
  points: ApiLiquidityHubStressPoint[] | null;
}
