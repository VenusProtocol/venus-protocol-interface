import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardDrawdownCurve } from 'clients/api';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { CollateralAtRiskSection } from '..';

describe('CollateralAtRiskSection', () => {
  it('requests the curve where all assets except stablecoins drop', async () => {
    (getRiskDashboardDrawdownCurve as Mock).mockResolvedValue({
      chainId: '56',
      scenario: 'all',
      asOf: null,
      points: [],
    });

    renderComponent(<CollateralAtRiskSection />);

    await waitFor(() => expect(screen.getByText(en.statsPage.risk.noData)).toBeInTheDocument());
    expect(getRiskDashboardDrawdownCurve).toHaveBeenCalledWith({ scenario: 'all' });
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardDrawdownCurve as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<CollateralAtRiskSection />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.risk.unavailable)).toBeInTheDocument(),
    );
  });

  it('shows the time of the curve snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardDrawdownCurve as Mock).mockResolvedValue({
      chainId: '56',
      scenario: 'all',
      asOf: { blockNumber: '1', blockTimestamp },
      points: [],
    });

    renderComponent(<CollateralAtRiskSection />);

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
