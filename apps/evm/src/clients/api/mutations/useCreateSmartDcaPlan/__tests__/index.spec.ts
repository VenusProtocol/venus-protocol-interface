import BigNumber from 'bignumber.js';
import { encodeAbiParameters, encodeEventTopics } from 'viem';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useSendTransaction } from 'hooks/useSendTransaction';
import { useAnalytics } from 'libs/analytics';
import { smartDcaAbi } from 'libs/contracts';
import { renderHook } from 'testUtils/render';

import { useCreateSmartDcaPlan } from '..';

vi.mock('libs/contracts');

const fakeSmartDcaAddress = '0x3066D1E43F56d908A292B5C4B9D0d38Eb7091515';

const fakeAnalyticProps = {
  assetSymbol: 'BTCB',
  stablecoinSymbol: 'USDT',
  usdAmount: 120,
  totalBuys: 12,
  tokenAmountTokens: 120,
};

const fakeInput = {
  pairId: 3,
  amountMantissa: new BigNumber('120000000'),
  buys: 12,
  analyticProps: fakeAnalyticProps,
};

const planCreatedLog = {
  address: fakeSmartDcaAddress,
  topics: encodeEventTopics({
    abi: smartDcaAbi,
    eventName: 'PlanCreated',
    args: { planId: 42n, owner: fakeAccountAddress, pairId: 3 },
  }),
  data: encodeAbiParameters(
    [
      { type: 'uint256' },
      { type: 'uint256' },
      { type: 'uint256' },
      { type: 'uint256' },
      { type: 'uint8' },
      { type: 'uint32' },
    ],
    [120000000n, 120000000n, 10000000n, 10000000n, 12, 1],
  ),
  blockNumber: 1n,
  blockHash: '0x1',
  logIndex: 0,
  transactionHash: '0x2',
  transactionIndex: 0,
  removed: false,
};

const mockCaptureAnalyticEvent = vi.fn();

describe('useCreateSmartDcaPlan', () => {
  beforeEach(() => {
    mockCaptureAnalyticEvent.mockClear();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent: mockCaptureAnalyticEvent });
    (useGetContractAddress as Mock).mockImplementation(() => ({ address: fakeSmartDcaAddress }));
  });

  it('creates a plan for the connected account and refreshes Smart DCA data', async () => {
    renderHook(() => useCreateSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { fn, onConfirmed, options } = (useSendTransaction as Mock).mock.calls[0][0];

    expect(options).toEqual({ waitForConfirmation: true, rejectUnconfirmed: true });
    expect(
      await fn({ pairId: 3, amountMantissa: new BigNumber('120000000'), buys: 12 }),
    ).toMatchObject({
      address: fakeSmartDcaAddress,
      functionName: 'createPlan',
      args: [3, 120000000n, 12, fakeAccountAddress],
    });

    onConfirmed({
      input: { pairId: 3, amountMantissa: new BigNumber('120000000'), buys: 12 },
      transactionReceipt: { logs: [] },
    });

    expect(mockCaptureAnalyticEvent).not.toHaveBeenCalled();
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: [FunctionKey.GET_SMART_DCA_PLANS],
    });
  });

  it('captures the signed event without the token amount', () => {
    renderHook(() => useCreateSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onSigned } = (useSendTransaction as Mock).mock.calls[0][0];

    onSigned({ input: fakeInput });

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('dca_create_signed', {
      assetSymbol: 'BTCB',
      stablecoinSymbol: 'USDT',
      usdAmount: 120,
      totalBuys: 12,
    });
  });

  it('captures the created plan ID from the transaction receipt', () => {
    renderHook(() => useCreateSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onConfirmed } = (useSendTransaction as Mock).mock.calls[0][0];

    onConfirmed({ input: fakeInput, transactionReceipt: { logs: [planCreatedLog] } });

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('DCA plan created', {
      ...fakeAnalyticProps,
      planId: '42',
    });
  });

  it('reads the created plan ID from gasless transaction receipts', () => {
    renderHook(() => useCreateSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { onConfirmed } = (useSendTransaction as Mock).mock.calls[0][0];

    onConfirmed({
      input: fakeInput,
      transactionReceipt: { transactionStatus: 'success', receipts: [{ logs: [planCreatedLog] }] },
    });

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('DCA plan created', {
      ...fakeAnalyticProps,
      planId: '42',
    });
  });
});
