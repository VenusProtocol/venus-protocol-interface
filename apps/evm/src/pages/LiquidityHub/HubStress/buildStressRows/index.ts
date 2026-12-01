import type { ApiLiquidityHubStressResource } from 'clients/api';
import type { LiquidityHub } from 'types';
import { areAddressesEqual, truncateAddress } from 'utilities';
import type { StressRow } from '../types';

export interface BuildStressRowsInput {
  resources: ApiLiquidityHubStressResource[];
  liquidityHub: LiquidityHub;
}

export const buildStressRows = ({ resources, liquidityHub }: BuildStressRowsInput): StressRow[] =>
  resources.map(resource => {
    const yieldGroup = liquidityHub.yieldGroups.find(group =>
      areAddressesEqual(group.address, resource.yieldGroupAddress),
    );
    const source = yieldGroup?.sources.find(item =>
      areAddressesEqual(item.address, resource.resourceAddress),
    );

    return {
      id: `${resource.yieldGroupAddress}-${resource.resourceAddress}`,
      resourceName: source?.name ?? truncateAddress(resource.resourceAddress),
      yieldGroupNameTranslationKey: yieldGroup?.nameTranslationKey,
      points: resource.points,
    };
  });
