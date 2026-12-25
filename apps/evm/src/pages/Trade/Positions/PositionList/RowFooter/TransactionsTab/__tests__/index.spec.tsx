import { fireEvent, screen } from '@testing-library/react';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { tradePositions } from '__mocks__/models/trade';
import { useGetAccountTransactionHistory } from 'clients/api';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';
import { TransactionsTab } from '..';

describe('TransactionsTab', () => {
  it('displays an error with a Retry button when the history fails to load', () => {
    const mockRefetch = vi.fn();
    (useGetAccountTransactionHistory as Mock).mockImplementation(() => ({
      data: undefined,
      error: new Error('Unexpected Server Error'),
      isLoading: false,
      refetch: mockRefetch,
    }));

    renderComponent(<TransactionsTab row={tradePositions[0]} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(
      screen.getByText(en.account.transactions.errorState.failedToFetchMessage),
    ).toBeInTheDocument();
    expect(screen.queryByText(en.account.transactions.placeholder.title)).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(en.errorState.buttonLabel));

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('displays the placeholder when the account has no transactions', () => {
    (useGetAccountTransactionHistory as Mock).mockImplementation(() => ({
      data: { count: 0, transactions: [] },
      isLoading: false,
    }));

    renderComponent(<TransactionsTab row={tradePositions[0]} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(screen.getByText(en.account.transactions.placeholder.title)).toBeInTheDocument();
  });
});
