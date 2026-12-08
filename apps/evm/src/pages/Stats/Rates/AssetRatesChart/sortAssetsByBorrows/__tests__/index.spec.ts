import BigNumber from 'bignumber.js';

import { assetData } from '__mocks__/models/asset';
import { sortAssetsByBorrows } from '..';

describe('sortAssetsByBorrows', () => {
  it('puts the assets with the most borrows first, without changing the input', () => {
    const assets = [
      { ...assetData[0], borrowBalanceCents: new BigNumber(10) },
      { ...assetData[1], borrowBalanceCents: new BigNumber(30) },
      { ...assetData[2], borrowBalanceCents: new BigNumber(20) },
    ];

    expect(sortAssetsByBorrows(assets).map(asset => asset.borrowBalanceCents.toNumber())).toEqual([
      30, 20, 10,
    ]);
    expect(assets[0].borrowBalanceCents.toNumber()).toBe(10);
  });
});
