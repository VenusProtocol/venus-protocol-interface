import { screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import {
  getLiquidationsSummary,
  getRiskDashboardWalletAggregates,
  useGetLiquidationsSummary,
} from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { LiquidationsKpis } from '..';

const getKpiCell = (label: string) =>
  screen.getByText(label).closest('div')?.parentElement as HTMLElement;

describe('LiquidationsKpis', () => {
  it('shows the unique borrowers of the period', async () => {
    (getLiquidationsSummary as Mock).mockResolvedValue({
      chainId: '56',
      count: '2026',
      debtRepaidUsdCents: '572470540',
      collateralSeizedUsdCents: '629717554',
      bonusUsdCents: '57247014',
      activeLiquidators: '6',
      uniqueBorrowers: '1252',
    });
    (getRiskDashboardWalletAggregates as Mock).mockResolvedValue({ walletsWithBadDebt: '1148' });

    renderComponent(<LiquidationsKpis periodDays={7} />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.liquidations.kpis.uniqueBorrowers)).toBeInTheDocument(),
    );
    expect(
      within(getKpiCell(en.statsPage.liquidations.kpis.uniqueBorrowers)).getByText('1,252'),
    ).toBeInTheDocument();
    expect(useGetLiquidationsSummary).toHaveBeenCalledWith({ periodDays: 7 });
  });
});
