import BigNumber from 'bignumber.js';

import { getSmartDcaProjection } from '..';

const baseInput = {
  depositTokens: new BigNumber(10000),
  months: 10,
  firstBuyDate: new Date(Date.UTC(2026, 10, 14, 16)),
  nowDate: new Date(Date.UTC(2026, 9, 31)),
  stableApyPercentage: new BigNumber(4.86),
  assetApyPercentage: new BigNumber(0.15),
  feeRatePercentage: new BigNumber(0),
  stablePriceCents: new BigNumber(100),
  assetPriceCents: new BigNumber(7838600),
};

describe('getSmartDcaProjection', () => {
  it('splits the deposit into equal buys', () => {
    const projection = getSmartDcaProjection(baseInput);

    expect(projection.perBuyTokens.toFixed()).toBe('1000');
    expect(projection.buyDates).toHaveLength(10);
  });

  it('adds the waiting interest to the total bought', () => {
    const projection = getSmartDcaProjection(baseInput);

    expect(projection.waitingInterestTokens.isGreaterThan(0)).toBe(true);
    expect(projection.totalBoughtTokens.toFixed()).toBe(
      projection.waitingInterestTokens.plus(10000).toFixed(),
    );
  });

  it('scales the waiting interest by the fee rate', () => {
    const withoutFee = getSmartDcaProjection(baseInput);
    const withFee = getSmartDcaProjection({ ...baseInput, feeRatePercentage: new BigNumber(5) });

    expect(withFee.waitingInterestTokens.toFixed(8)).toBe(
      withoutFee.waitingInterestTokens.multipliedBy(0.95).toFixed(8),
    );
  });

  it('returns no extra asset when nothing earns interest', () => {
    const projection = getSmartDcaProjection({
      ...baseInput,
      stableApyPercentage: new BigNumber(0),
      assetApyPercentage: new BigNumber(0),
    });

    expect(projection.extraAssetTokens.abs().isLessThan('1e-12')).toBe(true);
    expect(projection.projectedEarningsCents.toFixed()).toBe('0');
  });
});
