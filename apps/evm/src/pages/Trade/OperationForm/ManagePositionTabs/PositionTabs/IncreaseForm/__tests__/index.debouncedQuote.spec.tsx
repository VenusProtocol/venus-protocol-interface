import { fireEvent, waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import { exactInSwapQuote } from '__mocks__/models/swap';
import { tradePositions } from '__mocks__/models/trade';
import {
  type GetExactInSwapQuoteInput,
  useGetProportionalCloseTolerancePercentage,
  useGetSimulatedPool,
  useGetSwapQuote,
  useIncreaseTradePosition,
} from 'clients/api';
import { renderComponent } from 'testUtils/render';
import type { SwapQuote } from 'types';
import { convertTokensToMantissa } from 'utilities';
import { IncreaseForm } from '..';

// The global setup replaces this hook with the identity function, which hides the gap between the
// typed amount and the debounced one this test is about
vi.mock('hooks/useDebounceValue', async () => vi.importActual('hooks/useDebounceValue'));

const position = tradePositions[0];
const shortToken = position.shortAsset.vToken.underlyingToken;
const mockIncreaseTradePosition = vi.fn();

const createFakeSwapQuoteData = (amountTokens: string): { swapQuote: SwapQuote } => ({
  swapQuote: {
    ...exactInSwapQuote,
    fromToken: shortToken,
    toToken: position.longAsset.vToken.underlyingToken,
    priceImpactPercentage: 0.1,
    fromTokenAmountSoldMantissa: BigInt(
      convertTokensToMantissa({
        value: new BigNumber(amountTokens),
        token: shortToken,
      }).toFixed(),
    ),
  },
});

const fakeSwapQuotes: Record<string, { swapQuote: SwapQuote }> = {
  '0.1': createFakeSwapQuoteData('0.1'),
  '0.04': createFakeSwapQuoteData('0.04'),
};

describe('IncreaseForm debounced swap quote', () => {
  beforeEach(() => {
    mockIncreaseTradePosition.mockClear();
    (useIncreaseTradePosition as Mock).mockReturnValue({ mutateAsync: mockIncreaseTradePosition });

    (useGetProportionalCloseTolerancePercentage as Mock).mockReturnValue({
      data: { proportionalCloseTolerancePercentage: 2 },
    });

    (useGetSimulatedPool as Mock).mockImplementation(({ pool }) => ({
      isLoading: false,
      data: { pool },
    }));

    (useGetSwapQuote as Mock).mockImplementation((input: GetExactInSwapQuoteInput) => ({
      isLoading: false,
      data: fakeSwapQuotes[input.fromTokenAmountTokens.toFixed()],
    }));
  });

  it('does not submit the quote of the previous amount', async () => {
    const { container } = renderComponent(<IncreaseForm position={position} />, {
      accountAddress: position.positionAccountAddress,
    });

    const input = container.querySelector('input[name="shortAmountTokens"]') as HTMLInputElement;

    const getSubmitButton = () =>
      container.querySelector('button[type="submit"]') as HTMLButtonElement;
    const getForm = () => container.querySelector('form') as HTMLFormElement;

    fireEvent.change(input, { target: { value: '0.1' } });
    await waitFor(() => expect(getSubmitButton()).toBeEnabled());

    fireEvent.change(input, { target: { value: '0.04' } });
    fireEvent.submit(getForm());

    await waitFor(() => expect(getSubmitButton()).toBeEnabled());
    expect(mockIncreaseTradePosition).not.toHaveBeenCalled();

    fireEvent.submit(getForm());
    await waitFor(() => expect(mockIncreaseTradePosition).toHaveBeenCalledTimes(1));
    expect(mockIncreaseTradePosition.mock.calls[0][0].swapQuote).toBe(
      fakeSwapQuotes['0.04'].swapQuote,
    );
  });
});
