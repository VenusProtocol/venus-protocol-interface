import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useSendTransaction } from 'hooks/useSendTransaction';
import { useAnalytics } from 'libs/analytics';
import { VError } from 'libs/errors';
import { usePublicClient } from 'libs/wallet';
import { renderHook } from 'testUtils/render';

import { useCancelSmartDcaPlan } from '..';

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
  usdAmount: 60,
  waitingUsdAmount: 40,
  holdingUsdAmount: 20,
};

const mockCaptureAnalyticEvent = vi.fn();

describe('useCancelSmartDcaPlan', () => {
  beforeEach(() => {
    mockCaptureAnalyticEvent.mockClear();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent: mockCaptureAnalyticEvent });
    (useGetContractAddress as Mock).mockImplementation(() => ({ address: fakeSmartDcaAddress }));
  });

  it('cancels the plan and refreshes Smart DCA data', async () => {
    renderHook(() => useCancelSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { fn, onConfirmed, options } = (useSendTransaction as Mock).mock.calls[0][0];

    expect(options).toEqual({ waitForConfirmation: true, rejectUnconfirmed: true });
    expect(await fn({ planId: '9' })).toMatchObject({
      address: fakeSmartDcaAddress,
      functionName: 'cancelPlan',
      args: [9n, false, fakeAccountAddress],
    });

    onConfirmed({ input: { planId: '9' } });

    expect(mockCaptureAnalyticEvent).not.toHaveBeenCalled();
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: [FunctionKey.GET_SMART_DCA_PLANS],
    });
  });

  it('captures the signed and confirmed events', () => {
    renderHook(() => useCancelSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onSigned, onConfirmed } = (useSendTransaction as Mock).mock.calls[0][0];
    const input = { ...{ planId: '9' }, analyticProps: fakeAnalyticProps };

    onSigned({ input });
    onConfirmed({ input });

    expect(mockCaptureAnalyticEvent.mock.calls).toEqual([
      [
        'dca_cancel_signed',
        { ...fakePlanContext, usdAmount: 60, waitingUsdAmount: 40, holdingUsdAmount: 20 },
      ],
      ['DCA plan cancelled', fakeAnalyticProps],
    ]);
  });

  it('replays a reverted cancel to surface the contract error', async () => {
    const revertError = new Error('PlanInRunningRound');
    const simulateContract = vi.fn().mockRejectedValue(revertError);
    (usePublicClient as Mock).mockReturnValue({ publicClient: { simulateContract } });

    renderHook(() => useCancelSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onReverted } = (useSendTransaction as Mock).mock.calls[0][0];

    await expect(onReverted({ input: { planId: '9' } })).rejects.toBe(revertError);
    expect(simulateContract).toHaveBeenCalledWith(
      expect.objectContaining({
        address: fakeSmartDcaAddress,
        functionName: 'cancelPlan',
        args: [9n, false, fakeAccountAddress],
        account: fakeAccountAddress,
      }),
    );
  });

  it('still fails a reverted cancel when the replay no longer reverts', async () => {
    const simulateContract = vi.fn().mockResolvedValue({});
    (usePublicClient as Mock).mockReturnValue({ publicClient: { simulateContract } });

    renderHook(() => useCancelSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onReverted } = (useSendTransaction as Mock).mock.calls[0][0];

    await expect(onReverted({ input: { planId: '9' } })).rejects.toBeInstanceOf(VError);
  });
});
