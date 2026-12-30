import BigNumber from 'bignumber.js';
import { UserRejectedRequestError } from 'viem';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { useApproveToken, useGetAllowance } from 'clients/api';
import { useAnalytics } from 'libs/analytics';
import { getSmartDcaMockData } from 'testUtils/getSmartDcaMockData';
import { renderHook } from 'testUtils/render';

import { useSmartDcaTransactionCta } from '..';

describe('useSmartDcaTransactionCta', () => {
  it('approves an unlimited amount', async () => {
    const approveToken = vi.fn();
    (useApproveToken as Mock).mockImplementation(() => ({
      mutate: approveToken,
      isPending: false,
    }));
    (useGetAllowance as Mock).mockImplementation(() => ({
      data: { allowanceMantissa: new BigNumber(0) },
      isLoading: false,
    }));

    const { pairsData } = await getSmartDcaMockData();
    const pair = pairsData.pairs[0];

    const { result } = renderHook(
      () =>
        useSmartDcaTransactionCta({
          pair,
          amountTokens: new BigNumber(120),
          isValid: true,
          isPaused: false,
          submitLabelKey: 'deposit',
          isSubmitting: false,
          onSubmit: vi.fn(),
        }),
      { accountAddress: fakeAccountAddress },
    );

    expect(result.current.label).toBe(`Approve ${pair.stableToken.symbol}`);

    result.current.onClick();

    expect(approveToken).toHaveBeenCalledWith(
      {
        tokenAddress: pair.stableToken.address,
        spenderAddress: '0xfakeSmartDcaContractAddress',
      },
      expect.any(Object),
    );
  });

  it('tracks the approval and its outcome', async () => {
    const captureAnalyticEvent = vi.fn();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent });
    const approveToken = vi.fn();
    (useApproveToken as Mock).mockImplementation(() => ({
      mutate: approveToken,
      isPending: false,
    }));
    (useGetAllowance as Mock).mockImplementation(() => ({
      data: { allowanceMantissa: new BigNumber(0) },
      isLoading: false,
    }));

    const { pairsData } = await getSmartDcaMockData();
    const pair = pairsData.pairs[0];

    const { result } = renderHook(
      () =>
        useSmartDcaTransactionCta({
          pair,
          planId: '9',
          amountTokens: new BigNumber(120),
          isValid: true,
          isPaused: false,
          submitLabelKey: 'topUp',
          isSubmitting: false,
          onSubmit: vi.fn(),
        }),
      { accountAddress: fakeAccountAddress },
    );

    result.current.onClick();

    const approvalProps = {
      variant: 'top_up',
      assetSymbol: pair.assetToken.symbol,
      stablecoinSymbol: pair.stableToken.symbol,
      planId: '9',
    };
    const { onSuccess, onError } = approveToken.mock.calls[0][1];

    onError(new Error('Transaction failed'));
    onError(new UserRejectedRequestError(new Error('User rejected')));
    onSuccess();

    expect(captureAnalyticEvent.mock.calls).toEqual([
      ['dca_approval_initiated', approvalProps],
      ['dca_approval_rejected', approvalProps],
      ['dca_approval_signed', approvalProps],
    ]);
  });

  it.each([
    ['the allowance request has failed', { data: undefined, isLoading: false, isError: true }],
    ['the allowance is still loading', { data: undefined, isLoading: true }],
  ])('does not offer an approval while %s', async (_, allowanceQuery) => {
    const approveToken = vi.fn();
    const onSubmit = vi.fn();
    (useApproveToken as Mock).mockImplementation(() => ({
      mutate: approveToken,
      isPending: false,
    }));
    (useGetAllowance as Mock).mockImplementation(() => allowanceQuery);

    const { pairsData } = await getSmartDcaMockData();
    const pair = pairsData.pairs[0];

    const { result } = renderHook(
      () =>
        useSmartDcaTransactionCta({
          pair,
          amountTokens: new BigNumber(100),
          isValid: true,
          isPaused: false,
          submitLabelKey: 'deposit',
          isSubmitting: false,
          onSubmit,
        }),
      { accountAddress: fakeAccountAddress },
    );

    expect(result.current.label).toBe(`Deposit 100 ${pair.stableToken.symbol}`);
    expect(result.current.isDisabled).toBe(true);
    expect(result.current.isLoading).toBe(true);

    result.current.onClick();

    expect(approveToken).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps checking the allowance so the button recovers once the chain is back', async () => {
    const { pairsData } = await getSmartDcaMockData();

    renderHook(
      () =>
        useSmartDcaTransactionCta({
          pair: pairsData.pairs[0],
          amountTokens: new BigNumber(100),
          isValid: true,
          isPaused: false,
          submitLabelKey: 'deposit',
          isSubmitting: false,
          onSubmit: vi.fn(),
        }),
      { accountAddress: fakeAccountAddress },
    );

    expect(useGetAllowance).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ refetchInterval: expect.any(Number) }),
    );
  });
});
