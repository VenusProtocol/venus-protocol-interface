import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import { xvs } from '__mocks__/models/tokens';
import { vXvs } from '__mocks__/models/vTokens';
import { getLiquidationEvents, useGetLiquidationEvents } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { getTableColumnCells, getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { LiquidationEventsTable } from '..';
import { formatEventTime } from '../../formatEventTime';

vi.mock('../../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => (marketAddress: string) =>
    marketAddress === vXvs.address ? xvs : undefined,
}));

const event = {
  txHash: '0x8e49086e4d8420a042381e2a39e1a0e8c1b0d7d1d6c9b2e0c4f6a8d2e9b7c5a1',
  logIndex: 48,
  blockNumber: '136405017',
  blockTimestamp: '2026-11-29T10:17:25.000Z',
  debtMarketAddress: vXvs.address,
  collateralMarketAddress: '0x00000000000000000000000000000000000000Bb',
  borrowerAddress: '0x953a9DB799c5066B3E98E1f4c1D4F8C7E2a6b9D0',
  liquidatorAddress: '0x0870793286aaDa55D39CE7f82fb2766e8004cF43',
  repayAmountMantissa: '0',
  seizeTokensMantissa: '0',
  repayAmountUsdCents: '150000',
  collateralSeizedUsdCents: '165000',
};

describe('LiquidationEventsTable', () => {
  it.each([
    {
      columnLabel: en.statsPage.liquidations.events.columns.collateralSeized,
      unknownField: 'collateralSeizedUsdCents',
    },
    {
      columnLabel: en.statsPage.liquidations.events.columns.debtRepaid,
      unknownField: 'repayAmountUsdCents',
    },
  ])(
    'shows a dash when the $unknownField value is unknown',
    async ({ columnLabel, unknownField }) => {
      (getLiquidationEvents as Mock).mockResolvedValue({
        count: 1,
        events: [{ ...event, [unknownField]: null }],
      });

      renderComponent(<LiquidationEventsTable currentPage={0} onPageChange={vi.fn()} />);

      await waitFor(() =>
        expect(screen.getByText(en.statsPage.liquidations.events.title)).toBeInTheDocument(),
      );
      expect(getTableColumnTexts(columnLabel)).toEqual([PLACEHOLDER_KEY]);
    },
  );

  it('shows each event with its assets and requests the current page', async () => {
    (getLiquidationEvents as Mock).mockResolvedValue({ count: 1, events: [event] });

    renderComponent(
      <LiquidationEventsTable periodDays={7} currentPage={2} onPageChange={vi.fn()} />,
    );

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.liquidations.events.title)).toBeInTheDocument(),
    );
    expect(screen.getAllByText(xvs.symbol).length).toBeGreaterThan(0);
    expect(screen.getAllByText('0x00...00Bb').length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(formatEventTime({ blockTimestamp: event.blockTimestamp, t })).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText('$1.5K').length).toBeGreaterThan(0);
    const { columns } = en.statsPage.liquidations.events;
    const getColumnLinkHrefs = (columnLabel: string) =>
      getTableColumnCells(columnLabel).map(cell =>
        within(cell).getByRole('link').getAttribute('href'),
      );
    expect(getColumnLinkHrefs(columns.borrower)).toEqual([
      `https://debank.com/profile/${event.borrowerAddress}`,
    ]);
    expect(getColumnLinkHrefs(columns.liquidator)).toEqual([
      `https://debank.com/profile/${event.liquidatorAddress}`,
    ]);
    expect(getColumnLinkHrefs(columns.transaction)[0]).toMatch(new RegExp(`/tx/${event.txHash}$`));
    expect(useGetLiquidationEvents).toHaveBeenCalledWith({ page: 3, limit: 10, periodDays: 7 });
  });

  it('calls onPageChange and scrolls back to the table when the user goes to the next page', async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    (getLiquidationEvents as Mock).mockResolvedValue({ count: 25, events: [event] });
    const onPageChange = vi.fn();

    renderComponent(<LiquidationEventsTable currentPage={0} onPageChange={onPageChange} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.liquidations.events.title)).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByLabelText(en.pagination.goToNextPage));

    await waitFor(() => expect(onPageChange).toHaveBeenCalledWith(1));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('shows the unavailable state when the request fails', async () => {
    (getLiquidationEvents as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<LiquidationEventsTable currentPage={0} onPageChange={vi.fn()} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.liquidations.events.unavailable)).toBeInTheDocument(),
    );
  });

  it('shows a message when the period has no liquidation', async () => {
    (getLiquidationEvents as Mock).mockResolvedValue({ count: 0, events: [] });

    renderComponent(<LiquidationEventsTable currentPage={0} onPageChange={vi.fn()} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.liquidations.events.noData)).toBeInTheDocument(),
    );
  });
});
