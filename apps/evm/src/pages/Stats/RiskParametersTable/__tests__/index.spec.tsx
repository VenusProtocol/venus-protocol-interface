import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import {
  riskDashboardSpokeMarket,
  riskDashboardXvsMarket,
} from '__mocks__/models/riskDashboardMarkets';
import { vXvs } from '__mocks__/models/vTokens';
import { getRiskDashboardMarkets } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { RiskParametersTable } from '..';

vi.mock('libs/tokens/hooks/useGetVTokens', () => ({
  useGetVTokens: () => [vXvs],
}));

describe('RiskParametersTable', () => {
  it('hides the spoke markets', async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: null,
      markets: [riskDashboardXvsMarket, riskDashboardSpokeMarket],
    });

    renderComponent(<RiskParametersTable />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.riskParametersTable.title)).toBeInTheDocument(),
    );
    expect(screen.getAllByText(vXvs.underlyingToken.symbol).length).toBeGreaterThan(0);
    expect(screen.queryByText(riskDashboardSpokeMarket.marketAddress)).not.toBeInTheDocument();
  });
});
