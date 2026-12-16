import { maxUint256 } from 'viem';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useSendTransaction } from 'hooks/useSendTransaction';
import { useAnalytics } from 'libs/analytics';
import { renderHook } from 'testUtils/render';

import { useWithdrawSmartDcaPlan } from '..';

vi.mock('libs/contracts');

const fakeSmartDcaAddress = '0x3066D1E43F56d908A292B5C4B9D0d38Eb7091515';

const fakeAnalyticProps = {
  planId: '9',
  assetSymbol: 'BTCB',
  stablecoinSymbol: 'USDT',
  planState: 'active' as const,
  period: 'open' as const,
  buysCompleted: 2,
  totalBuys: 6,
  receiveTo: 'core_pool' as const,
  usdAmount: 21,
  tokenAmountTokens: 0.0001,
};

const mockCaptureAnalyticEvent = vi.fn();

describe('useWithdrawSmartDcaPlan', () => {
  beforeEach(() => {
    mockCaptureAnalyticEvent.mockClear();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent: mockCaptureAnalyticEvent });
    (useGetContractAddress as Mock).mockImplementation(() => ({ address: fakeSmartDcaAddress }));
  });

  it('withdraws everything bought to the chosen destination', async () => {
    renderHook(() => useWithdrawSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { fn } = (useSendTransaction as Mock).mock.calls[0][0];

    expect(await fn({ planId: '9', destination: 'core' })).toMatchObject({
      functionName: 'withdrawBought',
      args: [9n, maxUint256, true, fakeAccountAddress],
    });
    expect(await fn({ planId: '9', destination: 'wallet' })).toMatchObject({
      args: [9n, maxUint256, false, fakeAccountAddress],
    });
  });

  it('captures the signed and confirmed events', () => {
    renderHook(() => useWithdrawSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onSigned, onConfirmed } = (useSendTransaction as Mock).mock.calls[0][0];
    const input = { planId: '9', destination: 'core', analyticProps: fakeAnalyticProps };
    const { tokenAmountTokens: _tokenAmountTokens, ...signedProps } = fakeAnalyticProps;

    onSigned({ input });
    onConfirmed({ input });

    expect(mockCaptureAnalyticEvent.mock.calls).toEqual([
      ['dca_withdraw_signed', signedProps],
      ['DCA tokens withdrawn', fakeAnalyticProps],
    ]);
  });
});
