import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getLiquidatorsLeaderboard } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { LiquidatorsLeaderboard } from '..';

describe('LiquidatorsLeaderboard', () => {
  it('shows the top liquidators of the period, ranked', async () => {
    (getLiquidatorsLeaderboard as Mock).mockResolvedValue([
      {
        liquidatorAddress: '0x0870793286aaDa55D39CE7f82fb2766e8004cF43',
        liquidationCount: '47125',
        debtRepaidUsdCents: '150000',
        collateralSeizedUsdCents: '165000',
        bonusUsdCents: '15000',
      },
    ]);

    renderComponent(<LiquidatorsLeaderboard fromMs={1_000} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.liquidations.leaderboard.title)).toBeInTheDocument(),
    );
    expect(screen.getAllByText('47,125').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$1.5K').length).toBeGreaterThan(0);
    expect(getLiquidatorsLeaderboard).toHaveBeenCalledWith({ limit: 10, fromMs: 1_000 });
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
