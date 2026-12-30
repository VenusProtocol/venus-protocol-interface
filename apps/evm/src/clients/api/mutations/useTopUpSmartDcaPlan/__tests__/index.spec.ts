import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useSendTransaction } from 'hooks/useSendTransaction';
import { useAnalytics } from 'libs/analytics';
import { renderHook } from 'testUtils/render';

import { useTopUpSmartDcaPlan } from '..';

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

const fakeAnalyticProps = { ...fakePlanContext, usdAmount: 30, tokenAmountTokens: 30 };

const mockCaptureAnalyticEvent = vi.fn();

describe('useTopUpSmartDcaPlan', () => {
  beforeEach(() => {
    mockCaptureAnalyticEvent.mockClear();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent: mockCaptureAnalyticEvent });
    (useGetContractAddress as Mock).mockImplementation(() => ({ address: fakeSmartDcaAddress }));
  });

  it('tops up the plan and refreshes Smart DCA data', async () => {
    renderHook(() => useTopUpSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { fn, onConfirmed, options } = (useSendTransaction as Mock).mock.calls[0][0];

    expect(options).toEqual({ waitForConfirmation: true, rejectUnconfirmed: true });
    expect(await fn({ planId: '9', amountMantissa: new BigNumber('30000000') })).toMatchObject({
      address: fakeSmartDcaAddress,
      functionName: 'topUpPlan',
      args: [9n, 30000000n],
    });

    onConfirmed({ input: { planId: '9', amountMantissa: new BigNumber('30000000') } });

    expect(mockCaptureAnalyticEvent).not.toHaveBeenCalled();
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: [FunctionKey.GET_SMART_DCA_PLANS],
    });
  });

  it('captures the signed and confirmed events', () => {
    renderHook(() => useTopUpSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onSigned, onConfirmed } = (useSendTransaction as Mock).mock.calls[0][0];
    const input = {
      ...{ planId: '9', amountMantissa: new BigNumber('30000000') },
      analyticProps: fakeAnalyticProps,
    };

    onSigned({ input });
    onConfirmed({ input });

    expect(mockCaptureAnalyticEvent.mock.calls).toEqual([
      ['dca_top_up_signed', { ...fakePlanContext, usdAmount: 30 }],
      ['DCA plan topped up', fakeAnalyticProps],
    ]);
  });
});
