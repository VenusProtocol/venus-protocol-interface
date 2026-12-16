import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { usdc } from '__mocks__/models/tokens';
import { useGetBalanceOf } from 'clients/api';
import { renderHook } from 'testUtils/render';

import { useWalletBalance } from '..';

describe('useWalletBalance', () => {
  it('keeps polling the wallet balance', () => {
    renderHook(() => useWalletBalance({ token: usdc }), { accountAddress: fakeAccountAddress });

    const [, options] = (useGetBalanceOf as Mock).mock.calls.at(-1) ?? [];

    expect(options).toMatchObject({ enabled: true, refetchInterval: expect.any(Number) });
  });
});
