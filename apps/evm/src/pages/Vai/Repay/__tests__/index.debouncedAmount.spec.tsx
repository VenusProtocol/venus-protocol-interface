import { fireEvent, waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { poolData } from '__mocks__/models/pools';
import { vai } from '__mocks__/models/tokens';
import { useGetBalanceOf, useGetPool, useRepayVai } from 'clients/api';
import MAX_UINT256 from 'constants/maxUint256';
import { renderComponent } from 'testUtils/render';
import convertTokensToMantissa from 'utilities/convertTokensToMantissa';
import { Repay } from '..';

vi.mock('hooks/useTokenApproval');

// The global setup replaces this hook with the identity function, which hides the gap between the
// typed amount and the debounced one this test is about
vi.mock('hooks/useDebounceValue', async () => vi.importActual('hooks/useDebounceValue'));

const mockRepayVai = vi.fn();

describe('Repay debounced amount', () => {
  beforeEach(() => {
    mockRepayVai.mockClear();
    (useRepayVai as Mock).mockReturnValue({ mutateAsync: mockRepayVai });
    (useGetBalanceOf as Mock).mockReturnValue({
      data: { balanceMantissa: MAX_UINT256 },
      isLoading: false,
    });
    (useGetPool as Mock).mockReturnValue({
      isLoading: false,
      data: {
        pool: {
          ...poolData[0],
          vai: {
            token: vai,
            tokenPriceCents: new BigNumber(100),
            borrowAprPercentage: new BigNumber(1),
            userBorrowBalanceTokens: new BigNumber(5),
            userBorrowBalanceCents: new BigNumber(500),
          },
        },
      },
    });
  });

  it.each([
    {
      previousAmount: '5',
      amount: '1',
      expected: convertTokensToMantissa({ value: new BigNumber(1), token: vai }),
    },
    { previousAmount: '1', amount: '5', expected: MAX_UINT256 },
  ])(
    'repays $amount when the amount was changed from $previousAmount right before submitting',
    async ({ previousAmount, amount, expected }) => {
      const { container, getByPlaceholderText } = renderComponent(<Repay />, {
        accountAddress: fakeAccountAddress,
      });

      const input = getByPlaceholderText('0.00');

      fireEvent.change(input, { target: { value: previousAmount } });
      await waitFor(() => expect(container.querySelector('button[type="submit"]')).toBeEnabled());
      await new Promise(resolve => setTimeout(resolve, 500));

      fireEvent.change(input, { target: { value: amount } });
      fireEvent.submit(container.querySelector('form') as HTMLFormElement);

      await waitFor(() => expect(mockRepayVai).toHaveBeenCalledTimes(1));
      expect(mockRepayVai.mock.calls[0][0].amountMantissa.toFixed()).toBe(expected.toFixed());
    },
  );
});
