import { getUtilizationRatePercentage } from '..';

const baseInput = {
  cashMantissa: '700',
  totalBorrowsMantissa: '300',
  badDebtMantissa: '0',
  totalReservesMantissa: '0',
};

describe('getUtilizationRatePercentage', () => {
  it('returns the borrowed share of the supplied assets', () => {
    expect(getUtilizationRatePercentage(baseInput)).toBe(30);
  });

  it('counts bad debt as borrowed and removes reserves from the supplied assets', () => {
    expect(
      getUtilizationRatePercentage({
        ...baseInput,
        badDebtMantissa: '100',
        totalReservesMantissa: '100',
      }),
    ).toBe(40);
  });

  it('returns 0 when nothing is borrowed', () => {
    expect(
      getUtilizationRatePercentage({ ...baseInput, totalBorrowsMantissa: '0', cashMantissa: '0' }),
    ).toBe(0);
  });

  it('caps the result at 100%', () => {
    expect(
      getUtilizationRatePercentage({
        ...baseInput,
        cashMantissa: '0',
        totalReservesMantissa: '10',
      }),
    ).toBe(100);
  });

  it('returns undefined when borrows exist but nothing is left supplied', () => {
    expect(
      getUtilizationRatePercentage({
        ...baseInput,
        cashMantissa: '0',
        totalReservesMantissa: '300',
      }),
    ).toBeUndefined();
  });
});
