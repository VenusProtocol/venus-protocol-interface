import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { useApproveToken, useGetAllowance } from 'clients/api';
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

    expect(approveToken).toHaveBeenCalledWith({
      tokenAddress: pair.stableToken.address,
      spenderAddress: '0xfakeSmartDcaContractAddress',
    });
  });
});
