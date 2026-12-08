import { ChainId } from 'types';
import { getPlaceholderTopWallets } from '..';

const previousData = {
  chainId: '56',
  kind: 'borrowers' as const,
  asOf: null,
  wallets: [],
};

describe('getPlaceholderTopWallets', () => {
  it('keeps the previous wallets for the same chain and kind', () => {
    expect(
      getPlaceholderTopWallets({
        previousData,
        previousInput: { chainId: ChainId.BSC_MAINNET, kind: 'borrowers' },
        chainId: ChainId.BSC_MAINNET,
        kind: 'borrowers',
      }),
    ).toBe(previousData);
  });

  it('drops the previous wallets when the chain changes', () => {
    expect(
      getPlaceholderTopWallets({
        previousData,
        previousInput: { chainId: ChainId.BSC_MAINNET, kind: 'borrowers' },
        chainId: ChainId.BSC_TESTNET,
        kind: 'borrowers',
      }),
    ).toBeUndefined();
  });

  it('drops the previous wallets when the kind changes', () => {
    expect(
      getPlaceholderTopWallets({
        previousData,
        previousInput: { chainId: ChainId.BSC_MAINNET, kind: 'borrowers' },
        chainId: ChainId.BSC_MAINNET,
        kind: 'suppliers',
      }),
    ).toBeUndefined();
  });

  it('returns nothing without a previous query', () => {
    expect(
      getPlaceholderTopWallets({ chainId: ChainId.BSC_MAINNET, kind: 'borrowers' }),
    ).toBeUndefined();
  });
});
