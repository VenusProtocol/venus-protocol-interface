import { screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getLiquidatorsLeaderboard, useGetLiquidatorsLeaderboard } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { getTableColumnCells, getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { LiquidatorsLeaderboard } from '..';
import { formatEventTime } from '../../formatEventTime';

describe('LiquidatorsLeaderboard', () => {
  it('shows the top liquidators of the period, ranked', async () => {
    (getLiquidatorsLeaderboard as Mock).mockResolvedValue([
      {
        liquidatorAddress: '0x0870793286aaDa55D39CE7f82fb2766e8004cF43',
        liquidationCount: '47125',
        debtRepaidUsdCents: '150000',
        collateralSeizedUsdCents: '165000',
        bonusUsdCents: '15000',
        uniqueBorrowers: '3120',
        firstLiquidationAt: '2026-01-05T08:00:00.000Z',
        lastLiquidationAt: null,
      },
      {
        liquidatorAddress: '0x7546966122E636A601a3eA4497d3509F160771d8',
        liquidationCount: '10',
        debtRepaidUsdCents: '1000',
        collateralSeizedUsdCents: '1100',
        bonusUsdCents: '100',
      },
    ]);

    renderComponent(<LiquidatorsLeaderboard periodDays={7} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.liquidations.leaderboard.title)).toBeInTheDocument(),
    );
    expect(screen.getAllByText('47,125').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$1.5K').length).toBeGreaterThan(0);
    const { columns } = en.statsPage.liquidations.leaderboard;
    expect(
      getTableColumnCells(columns.liquidator).map(cell =>
        within(cell).getByRole('link').getAttribute('href'),
      ),
    ).toEqual([
      'https://debank.com/profile/0x0870793286aaDa55D39CE7f82fb2766e8004cF43',
      'https://debank.com/profile/0x7546966122E636A601a3eA4497d3509F160771d8',
    ]);
    expect(getTableColumnTexts(columns.uniqueBorrowers)).toEqual(['3,120', PLACEHOLDER_KEY]);
    expect(getTableColumnTexts(columns.firstLiquidation)).toEqual([
      formatEventTime({ blockTimestamp: '2026-01-05T08:00:00.000Z', t }),
      PLACEHOLDER_KEY,
    ]);
    expect(getTableColumnTexts(columns.lastLiquidation)).toEqual([
      PLACEHOLDER_KEY,
      PLACEHOLDER_KEY,
    ]);
    expect(useGetLiquidatorsLeaderboard).toHaveBeenCalledWith({ limit: 10, periodDays: 7 });
  });

  it('shows the unavailable state when the request fails', async () => {
    (getLiquidatorsLeaderboard as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<LiquidatorsLeaderboard />);

    await waitFor(() =>
      expect(
        screen.getByText(en.statsPage.liquidations.leaderboard.unavailable),
      ).toBeInTheDocument(),
    );
  });
});
