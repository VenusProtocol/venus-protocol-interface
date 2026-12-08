import { fireEvent, screen } from '@testing-library/react';

import vTokens from '__mocks__/models/vTokens';
import { renderComponent } from 'testUtils/render';
import { getAddress } from 'viem';
import { Wallets } from '..';

vi.mock('../WalletsTable', async () => {
  const { useState } = await import('react');

  return {
    WALLETS_PAGE_PARAM_KEY: 'walletsPage',
    WalletsTable: ({
      riskStatus,
      marketAddresses,
      suppliedMarketAddresses,
      borrowedMarketAddresses,
      currentPage,
    }: {
      riskStatus?: string;
      marketAddresses: string[];
      suppliedMarketAddresses: string[];
      borrowedMarketAddresses: string[];
      currentPage: number;
    }) => {
      const [mountRiskStatus] = useState(riskStatus);

      return (
        <div
          data-testid="wallets-table"
          data-props={JSON.stringify({
            riskStatus,
            mountRiskStatus,
            marketAddresses,
            suppliedMarketAddresses,
            borrowedMarketAddresses,
            currentPage,
          })}
        />
      );
    },
  };
});

// The first BNB option is vBNB, because the sort keeps the order of equal labels.
const bnbVTokenAddress = getAddress(
  vTokens.find(vToken => vToken.symbol === 'vBNB')?.address ?? '',
);

const getWalletsTableProps = () =>
  JSON.parse(screen.getByTestId('wallets-table').getAttribute('data-props') ?? '{}');

describe('pages/Stats/Wallets', () => {
  it('renders the table without filters by default', () => {
    renderComponent(<Wallets />);

    expect(getWalletsTableProps()).toEqual({
      marketAddresses: [],
      suppliedMarketAddresses: [],
      borrowedMarketAddresses: [],
      currentPage: 0,
    });
  });

  it('passes the selected risk status to the table and resets the page', () => {
    renderComponent(<Wallets />, { routerInitialEntries: ['/?walletsPage=3'] });
    expect(getWalletsTableProps().currentPage).toBe(2);

    fireEvent.click(screen.getByText('All'));
    fireEvent.click(screen.getAllByText('At risk')[0]);

    expect(getWalletsTableProps().riskStatus).toBe('at_risk');
    expect(getWalletsTableProps().currentPage).toBe(0);
  });

  it('remounts the table when the risk status changes, so the sort resets', () => {
    renderComponent(<Wallets />);

    fireEvent.click(screen.getByText('All'));
    fireEvent.click(screen.getAllByText('Eligible for liquidation')[0]);

    expect(getWalletsTableProps().mountRiskStatus).toBe('eligible_for_liquidation');
  });

  it.each([
    ['Market', 'marketAddresses'],
    ['Supplied assets', 'suppliedMarketAddresses'],
    ['Borrowed assets', 'borrowedMarketAddresses'],
  ])(
    'passes the assets selected in the %s filter to the table and resets the page',
    (filterLabel, propName) => {
      renderComponent(<Wallets />, { routerInitialEntries: ['/?walletsPage=3'] });
      expect(getWalletsTableProps().currentPage).toBe(2);

      fireEvent.click(screen.getByText(filterLabel));
      const bnbOption = screen.getAllByText('BNB')[0].closest('label');
      fireEvent.click(bnbOption?.querySelector('input') as HTMLInputElement);

      expect(getWalletsTableProps()[propName]).toEqual([bnbVTokenAddress]);
      expect(getWalletsTableProps().currentPage).toBe(0);
    },
  );
});
