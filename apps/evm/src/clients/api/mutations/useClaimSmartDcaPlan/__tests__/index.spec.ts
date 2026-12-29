import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useSendTransaction } from 'hooks/useSendTransaction';
import { useAnalytics } from 'libs/analytics';
import { renderHook } from 'testUtils/render';

import { useClaimSmartDcaPlan } from '..';

vi.mock('libs/contracts');

const fakeSmartDcaAddress = '0x3066D1E43F56d908A292B5C4B9D0d38Eb7091515';

const fakePlanContext = {
  planId: '9',
  assetSymbol: 'BTCB',
  stablecoinSymbol: 'USDT',
  planState: 'active' as const,
  period: 'open' as const,
  buysCompleted: 2,
  totalBuys: 6,
};

const fakeAnalyticProps = {
  ...fakePlanContext,
  receiveTo: 'core_pool' as const,
  usdAmount: 30,
  tokenAmountTokens: 30,
};

const mockCaptureAnalyticEvent = vi.fn();

describe('useClaimSmartDcaPlan', () => {
  beforeEach(() => {
    mockCaptureAnalyticEvent.mockClear();
    (queryClient.invalidateQueries as Mock).mockClear();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent: mockCaptureAnalyticEvent });
    (useGetContractAddress as Mock).mockImplementation(() => ({ address: fakeSmartDcaAddress }));
  });

  it('claims the plan to the chosen destination and refreshes Smart DCA data', async () => {
    renderHook(() => useClaimSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { fn, onConfirmed, options } = (useSendTransaction as Mock).mock.calls[0][0];

    expect(options).toEqual({ waitForConfirmation: true, rejectUnconfirmed: true });
    expect(await fn({ planId: '9', destination: 'core' as const })).toMatchObject({
      address: fakeSmartDcaAddress,
      functionName: 'claimPlan',
      args: [9n, true, fakeAccountAddress],
    });

    onConfirmed({ input: { planId: '9', destination: 'core' as const } });

    expect(mockCaptureAnalyticEvent).not.toHaveBeenCalled();
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: [FunctionKey.GET_SMART_DCA_PLANS],
    });
  });

  it('captures the signed and confirmed events', () => {
    renderHook(() => useClaimSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onSigned, onConfirmed } = (useSendTransaction as Mock).mock.calls[0][0];
    const input = {
      ...{ planId: '9', destination: 'core' as const },
      analyticProps: fakeAnalyticProps,
    };

    onSigned({ input });
    onConfirmed({ input });

    expect(mockCaptureAnalyticEvent.mock.calls).toEqual([
      ['dca_claim_signed', { ...fakePlanContext, receiveTo: 'core_pool' as const, usdAmount: 30 }],
      ['DCA plan claimed', fakeAnalyticProps],
    ]);
  });

  it.each([
    { destination: 'core' as const, expectedCalls: 1 },
    { destination: 'wallet' as const, expectedCalls: 0 },
  ])(
    'refreshes pools $expectedCalls time(s) when the destination is $destination',
    ({ destination, expectedCalls }) => {
      renderHook(() => useClaimSmartDcaPlan(), { accountAddress: fakeAccountAddress });

      const { onConfirmed } = (useSendTransaction as Mock).mock.calls[0][0];

      onConfirmed({ input: { planId: '9', destination } });

      const poolsCalls = (queryClient.invalidateQueries as Mock).mock.calls.filter(
        ([filters]) => filters.queryKey[0] === FunctionKey.GET_POOLS,
      );

      expect(poolsCalls).toHaveLength(expectedCalls);
      expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: [FunctionKey.GET_SMART_DCA_PLANS],
      });
    },
  );
});
