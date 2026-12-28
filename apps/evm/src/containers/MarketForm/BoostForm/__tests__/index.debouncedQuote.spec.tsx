import { fireEvent, waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { exactInSwapQuote } from '__mocks__/models/swap';
import {
  type GetExactInSwapQuoteInput,
  useGetSwapQuote,
  useOpenLeveragedPosition,
} from 'clients/api';
import { useSimulatePoolMutations } from 'hooks/useSimulatePoolMutations';
import { renderComponent } from 'testUtils/render';
import { convertTokensToMantissa } from 'utilities';
import BoostForm from '..';
import { fakeAsset, fakePool } from '../__testUtils__/fakeData';
import TEST_IDS from '../testIds';

// The global setup replaces this hook with the identity function, which hides the gap between the
// typed amount and the debounced one this test is about
vi.mock('hooks/useDebounceValue', async () => vi.importActual('hooks/useDebounceValue'));

const mockOpenLeveragedPosition = vi.fn();

describe('BoostForm debounced swap quote', () => {
  beforeEach(() => {
    mockOpenLeveragedPosition.mockClear();
    (useOpenLeveragedPosition as Mock).mockReturnValue({ mutateAsync: mockOpenLeveragedPosition });

    (useSimulatePoolMutations as Mock).mockReturnValue({
      isLoading: false,
      data: { pool: fakePool },
    });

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
      <BoostForm asset={fakeAsset} pool={fakePool} />,
      { accountAddress: fakeAccountAddress },
    );

    const input = getByTestId(TEST_IDS.tokenTextField);

    const getSubmitButton = () =>
      container.querySelector('button[type="submit"]') as HTMLButtonElement;
    const getForm = () => container.querySelector('form') as HTMLFormElement;

    fireEvent.change(input, { target: { value: '1' } });
    await waitFor(() => expect(getSubmitButton()).toBeEnabled());

    fireEvent.change(input, { target: { value: '0.5' } });
    fireEvent.submit(getForm());

    await waitFor(() => expect(getSubmitButton()).toBeEnabled());
    expect(mockOpenLeveragedPosition).not.toHaveBeenCalled();

    fireEvent.submit(getForm());
    await waitFor(() => expect(mockOpenLeveragedPosition).toHaveBeenCalledTimes(1));
    expect(mockOpenLeveragedPosition.mock.calls[0][0].swapQuote.fromTokenAmountSoldMantissa).toBe(
      BigInt(
        convertTokensToMantissa({
          value: new BigNumber('0.5'),
          token: fakeAsset.vToken.underlyingToken,
        }).toFixed(),
      ),
    );
  });
});
