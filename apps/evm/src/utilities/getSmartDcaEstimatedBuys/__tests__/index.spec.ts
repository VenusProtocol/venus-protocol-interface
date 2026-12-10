import BigNumber from 'bignumber.js';

import type { SmartDcaBuy } from 'types';

import { getSmartDcaEstimatedBuys } from '..';

const makeBuy = (buyIndex: number, date: string, status: SmartDcaBuy['status']): SmartDcaBuy => ({
  buyIndex,
  date: new Date(date),
  status,
});

describe('getSmartDcaEstimatedBuys', () => {
  it('rolls waiting interest into later buys, as in the PRD example', () => {
    const buys = [
      makeBuy(5, '2026-11-14T16:00:00Z', 'done'),
      makeBuy(6, '2026-12-14T16:00:00Z', 'next'),
      makeBuy(7, '2027-01-14T16:00:00Z', 'scheduled'),
      makeBuy(8, '2027-02-14T16:00:00Z', 'scheduled'),
      makeBuy(9, '2027-03-14T16:00:00Z', 'scheduled'),
      makeBuy(10, '2027-04-14T16:00:00Z', 'scheduled'),
    ];

    const estimates = getSmartDcaEstimatedBuys({
      buys,
      waitingTokens: new BigNumber(5075.83),
      nextBuyTokens: new BigNumber(5075.83).dividedBy(5),
      stableApyPercentage: new BigNumber(4.86),
      feeRatePercentage: new BigNumber(0),
      stablePriceCents: new BigNumber(100),
      assetPriceCents: new BigNumber(10000000),
      nowDate: new Date('2026-11-14T16:00:00Z'),
    });

    expect(estimates.map(estimate => estimate.buyIndex)).toEqual([6, 7, 8, 9, 10]);
    expect(
      estimates.map(estimate => estimate.spendTokens.toFixed(2, BigNumber.ROUND_HALF_UP)),
    ).toEqual(['1015.17', '1024.25', '1028.38', '1032.13', '1036.30']);
    expect(estimates[0].boughtTokens?.toFixed(6, BigNumber.ROUND_HALF_UP)).toBe('0.010152');
  });

  it('leaves the bought estimate out without prices', () => {
    const [estimate] = getSmartDcaEstimatedBuys({
      buys: [makeBuy(1, '2026-12-14T16:00:00Z', 'next')],
      waitingTokens: new BigNumber(100),
      nextBuyTokens: new BigNumber(100),
      stableApyPercentage: new BigNumber(0),
      feeRatePercentage: new BigNumber(0),
      nowDate: new Date('2026-11-14T16:00:00Z'),
    });

    expect(estimate.spendTokens.toFixed()).toBe('100');
    expect(estimate.boughtTokens).toBeUndefined();
  });
});
