import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardDrawdownCurve } from 'clients/api';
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
});
