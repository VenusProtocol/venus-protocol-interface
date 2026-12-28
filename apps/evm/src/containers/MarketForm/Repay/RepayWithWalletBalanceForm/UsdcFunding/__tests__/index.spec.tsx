import { render, screen } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import { useGetTokenBalances } from 'clients/api';
import { useAccountChainId, useChainId } from 'libs/wallet';
import { ChainId, type Token } from 'types';
import { UsdcFunding } from '..';

vi.mock('libs/wallet');

const token: Token = {
  symbol: 'USDC',
  decimals: 6,
  iconSrc: '',
  address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  chainId: ChainId.ETHEREUM,
};
const props = {
  accountAddress: '0x1111111111111111111111111111111111111111' as const,
  token,
  walletBalanceTokens: new BigNumber(0),
  borrowBalanceTokens: new BigNumber(1),
};

const zeroBalance = { token, balanceMantissa: new BigNumber(0) };
const completedQuery = {
  isSuccess: true,
  isFetching: false,
  isPaused: false,
  isPlaceholderData: false,
  data: { tokenBalances: [zeroBalance] },
};

beforeEach(() => {
  (useGetTokenBalances as Mock).mockReturnValue(completedQuery);
  vi.mocked(useChainId).mockReturnValue({ chainId: ChainId.ETHEREUM });
  vi.mocked(useAccountChainId).mockReturnValue({ chainId: ChainId.ETHEREUM });
});

it('offers only fixed external routes behind a closed disclosure', () => {
  const { container } = render(<UsdcFunding {...props} />);
  expect(useGetTokenBalances).toHaveBeenLastCalledWith(
    { accountAddress: props.accountAddress, tokens: [token] },
    { enabled: true },
  );
  const details = container.querySelector('details');
  expect(details?.open).toBe(false);
  details?.querySelector('summary')?.click();
  expect(details?.open).toBe(true);
  const links = screen.getAllByRole('link');
  expect(links.map(link => link.getAttribute('href'))).toEqual([
    'https://www.bitpont.com/swap/ethereum/eth/usdc/#swap-workspace',
    'https://www.bitpont.com/bridge/polygon/usdc/ethereum/usdc/#bridgeTicket',
  ]);
  for (const link of links) {
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  }
});

it.each([
  { walletBalanceTokens: undefined },
  { walletBalanceTokens: new BigNumber('0.01') },
  { borrowBalanceTokens: new BigNumber(0) },
  { token: { ...token, address: '0x1111111111111111111111111111111111111111' as const } },
  { token: { ...token, chainId: ChainId.ARBITRUM_ONE } },
])('hides other tokens, missing balances, funded wallets and zero debt', change => {
  const { container } = render(<UsdcFunding {...props} {...change} />);
  expect(container.childElementCount).toBe(0);
});

it('hides a mismatched wallet chain', () => {
  vi.mocked(useAccountChainId).mockReturnValue({ chainId: ChainId.ARBITRUM_ONE });
  const { container } = render(<UsdcFunding {...props} />);
  expect(container.childElementCount).toBe(0);
});

it.each([
  { isSuccess: false, data: undefined },
  { data: { tokenBalances: [] } },
  { data: { tokenBalances: [{ ...zeroBalance, balanceMantissa: new BigNumber(1) }] } },
  { data: { tokenBalances: [{ ...zeroBalance, token: { ...token, chainId: ChainId.ARBITRUM_ONE } }] } },
  { isFetching: true },
  { isPaused: true },
  { isPlaceholderData: true },
])('requires verified zero USDC even when the pool balance falls back to zero', change => {
  (useGetTokenBalances as Mock).mockReturnValue({ ...completedQuery, ...change });
  const { container } = render(<UsdcFunding {...props} />);
  expect(container.childElementCount).toBe(0);
});

it('does not request verification for a different wallet chain', () => {
  vi.mocked(useAccountChainId).mockReturnValue({ chainId: ChainId.ARBITRUM_ONE });
  render(<UsdcFunding {...props} />);
  expect(useGetTokenBalances).toHaveBeenLastCalledWith(
    { accountAddress: props.accountAddress, tokens: [token] },
    { enabled: false },
  );
});
