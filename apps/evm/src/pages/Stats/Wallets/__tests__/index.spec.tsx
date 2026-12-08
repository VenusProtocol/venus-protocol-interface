import { fireEvent, screen } from '@testing-library/react';

import vTokens from '__mocks__/models/vTokens';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { getAddress } from 'viem';
import { Wallets } from '..';

vi.mock('../WalletsTable', async () => {
  const { useState } = await import('react');

  return {
    WALLETS_PAGE_PARAM_KEY: 'walletsPage',
    WalletsTable: ({
      riskStatus,
      accountAddresses,
      marketAddresses,
      suppliedMarketAddresses,
      borrowedMarketAddresses,
      currentPage,
    }: {
      riskStatus?: string;
      accountAddresses: string[];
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
            accountAddresses,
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

const badChecksumAddress = '0x7546966122e636A601A3EA4497D3509F160771D8';

const getWalletsTableProps = () =>
  JSON.parse(screen.getByTestId('wallets-table').getAttribute('data-props') ?? '{}');

describe('pages/Stats/Wallets', () => {
  it('renders the table without filters by default', () => {
    renderComponent(<Wallets />);

    expect(getWalletsTableProps()).toEqual({
      accountAddresses: [],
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

  it('passes the no risk status to the table', () => {
    renderComponent(<Wallets />);

    fireEvent.click(screen.getByText('All'));
    fireEvent.click(screen.getAllByText('No risk')[0]);

    expect(getWalletsTableProps().riskStatus).toBe('no_risk');
  });

  it('searches a valid address in lowercase and resets the page only when the search changes', () => {
    renderComponent(<Wallets />, { routerInitialEntries: ['/?walletsPage=3'] });
    const searchField = screen.getByPlaceholderText(
      en.statsPage.walletsTable.filters.searchPlaceholder,
    );

    fireEvent.change(searchField, { target: { value: '0x7546' } });
    expect(getWalletsTableProps().accountAddresses).toEqual([]);
    expect(getWalletsTableProps().currentPage).toBe(2);
    expect(searchField.closest('.border-danger')).toBeNull();

    // Wrong checksum
    fireEvent.change(searchField, { target: { value: ` ${badChecksumAddress} ` } });
    expect(getWalletsTableProps().accountAddresses).toEqual([badChecksumAddress.toLowerCase()]);
    expect(getWalletsTableProps().currentPage).toBe(0);
    expect(searchField.closest('.border-danger')).toBeNull();

    fireEvent.change(searchField, { target: { value: `0x${'z'.repeat(40)}` } });
    expect(searchField.closest('.border-danger')).not.toBeNull();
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
