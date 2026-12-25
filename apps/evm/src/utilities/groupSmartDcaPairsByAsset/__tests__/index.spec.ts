import BigNumber from 'bignumber.js';

import type { SmartDcaPair } from 'types';

import { groupSmartDcaPairsByAsset } from '..';

const makePair = (pairId: number, asset: string, apy: number, isPaused = false) =>
  ({
    pairId,
    isPaused,
    assetToken: { address: asset, symbol: asset },
    stableToken: { address: `0x${pairId}`, symbol: 'USDT' },
    stableApyPercentage: new BigNumber(apy),
  }) as unknown as SmartDcaPair;

describe('groupSmartDcaPairsByAsset', () => {
  it('groups pairs by asset and keeps the highest waiting APY', () => {
    const groups = groupSmartDcaPairsByAsset([
      makePair(1, '0xb', 4),
      makePair(2, '0xb', 5),
      makePair(3, '0xe', 3),
    ]);

    expect(groups).toHaveLength(2);
    expect(groups[0].pairs).toHaveLength(2);
    expect(groups[0].maxStableApyPercentage?.toFixed()).toBe('5');
  });

  it('skips paused pairs when picking the highest waiting APY', () => {
    const groups = groupSmartDcaPairsByAsset([makePair(1, '0xb', 2), makePair(2, '0xb', 7, true)]);

    expect(groups[0].pairs).toHaveLength(2);
    expect(groups[0].maxStableApyPercentage?.toFixed()).toBe('2');
  });

  it('returns no waiting APY when every pair is paused', () => {
    const groups = groupSmartDcaPairsByAsset([makePair(1, '0xb', 7, true)]);

    expect(groups[0].maxStableApyPercentage).toBeUndefined();
  });
});
