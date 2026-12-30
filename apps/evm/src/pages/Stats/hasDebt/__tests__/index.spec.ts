import { maxUint256 } from 'viem';
import { hasDebt } from '..';

describe('hasDebt', () => {
  it.each([
    { healthFactorMantissa: maxUint256.toString(), expected: false },
    { healthFactorMantissa: '0', expected: true },
    { healthFactorMantissa: '1500000000000000000', expected: true },
  ])(
    'returns $expected for health factor $healthFactorMantissa',
    ({ healthFactorMantissa, expected }) => {
      expect(hasDebt({ healthFactorMantissa })).toBe(expected);
    },
  );
});
