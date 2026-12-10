import BigNumber from 'bignumber.js';

import type { SmartDcaPair, Token } from 'types';

export interface SmartDcaPairGroup {
  assetToken: Token;
  pairs: SmartDcaPair[];
  assetPriceCents?: BigNumber;
  assetApyPercentage?: BigNumber;
  maxStableApyPercentage?: BigNumber;
}

export const groupSmartDcaPairsByAsset = (pairs: SmartDcaPair[]): SmartDcaPairGroup[] => {
  const groups = new Map<string, SmartDcaPair[]>();

  pairs.forEach(pair => {
    const key = pair.assetToken.address.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), pair]);
  });

  return [...groups.values()].map(groupPairs => {
    const stableApys = groupPairs.flatMap(pair =>
      pair.isPaused ? [] : pair.stableApyPercentage ?? [],
    );

    return {
      assetToken: groupPairs[0].assetToken,
      pairs: groupPairs,
      assetPriceCents: groupPairs[0].assetPriceCents,
      assetApyPercentage: groupPairs[0].assetApyPercentage,
      maxStableApyPercentage: stableApys.length > 0 ? BigNumber.max(...stableApys) : undefined,
    };
  });
};
