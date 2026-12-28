import { fireEvent, waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { exactInSwapQuote } from '__mocks__/models/swap';
import { busd } from '__mocks__/models/tokens';
import {
  type GetExactInSwapQuoteInput,
  useGetPool,
  useGetSwapQuote,
  useSwapTokensAndRepay,
} from 'clients/api';
import { selectToken } from 'components/SelectTokenTextField/__testUtils__/testUtils';
import { getTokenTextFieldTestId } from 'components/SelectTokenTextField/testIdGetters';
import { type UseIsFeatureEnabledInput, useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useSimulatePoolMutations } from 'hooks/useSimulatePoolMutations';
import { renderComponent } from 'testUtils/render';
import { areTokensEqual, convertTokensToMantissa } from 'utilities';
import RepayWithWalletBalanceForm from '..';
import { fakeAsset, fakePool } from '../../__testUtils__/fakeData';
import TEST_IDS from '../testIds';

// The global setup replaces this hook with the identity function, which hides the gap between the
// typed amount and the debounced one this test is about
vi.mock('hooks/useDebounceValue', async () => vi.importActual('hooks/useDebounceValue'));

const mockSwap = vi.fn();

describe('RepayWithWalletBalanceForm debounced swap quote', () => {
  beforeEach(() => {
    mockSwap.mockClear();
    (useSwapTokensAndRepay as Mock).mockReturnValue({ mutateAsync: mockSwap });

    (useIsFeatureEnabled as Mock).mockImplementation(
      ({ name }: UseIsFeatureEnabledInput) => name === 'integratedSwap',
    );

    (useGetPool as Mock).mockReturnValue({
      isLoading: false,
      data: {
        pool: {
          ...fakePool,
          assets: fakePool.assets.map(asset =>
            areTokensEqual(asset.vToken.underlyingToken, busd)
              ? {
                  ...asset,
                  isRestricted: false,
                  isGated: false,
                  disabledTokenActions: [],
                  userWalletBalanceTokens: new BigNumber(10),
                }
              : asset,
          ),
        },
      },
    });

    (useSimulatePoolMutations as Mock).mockImplementation(({ pool }) => ({
      isLoading: false,
      data: { pool },
    }));

    (useGetSwapQuote as Mock).mockImplementation((input: GetExactInSwapQuoteInput) => ({
      isLoading: false,
      data: input.fromTokenAmountTokens.isGreaterThan(0)
        ? {
            swapQuote: {
              ...exactInSwapQuote,
              fromToken: input.fromToken,
              toToken: input.toToken,
              priceImpactPercentage: 0.1,
              fromTokenAmountSoldMantissa: BigInt(
                convertTokensToMantissa({
                  value: input.fromTokenAmountTokens,
                  token: input.fromToken,
                }).toFixed(),
              ),
              expectedToTokenAmountReceivedMantissa: 100000000n,
              minimumToTokenAmountReceivedMantissa: 100000000n,
            },
          }
        : undefined,
    }));
  });

  it('does not submit the quote of the previous amount', async () => {
    const { container, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeAsset} pool={fakePool} />,
      { accountAddress: fakeAccountAddress },
    );

    selectToken({
      container,
      selectTokenTextFieldTestId: TEST_IDS.selectTokenTextField,
      token: busd,
    });

    const input = getByTestId(
      getTokenTextFieldTestId({ parentTestId: TEST_IDS.selectTokenTextField }),
    );

    const getSubmitButton = () =>
      container.querySelector('button[type="submit"]') as HTMLButtonElement;
    const getForm = () => container.querySelector('form') as HTMLFormElement;

    fireEvent.change(input, { target: { value: '0.1' } });
    await waitFor(() => expect(getSubmitButton()).toBeEnabled());

    fireEvent.change(input, { target: { value: '0.04' } });
    fireEvent.submit(getForm());

    await waitFor(() => expect(getSubmitButton()).toBeEnabled());
    expect(mockSwap).not.toHaveBeenCalled();

    fireEvent.submit(getForm());
    await waitFor(() => expect(mockSwap).toHaveBeenCalledTimes(1));
    expect(mockSwap.mock.calls[0][0].swapQuote.fromTokenAmountSoldMantissa).toBe(
      BigInt(convertTokensToMantissa({ value: new BigNumber('0.04'), token: busd }).toFixed()),
    );
  });
});
