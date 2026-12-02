import { fireEvent, screen } from '@testing-library/react';
import type { Mock } from 'vitest';

import { vUsdc, vXvs } from '__mocks__/models/vTokens';
import { useGetPool } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { AssetRatesChart } from '..';

vi.mock('../AssetRatesLineChart', () => ({
  AssetRatesLineChart: ({ vToken, days }: { vToken: { address: string }; days: number }) => (
    <div data-testid="asset-rates-line-chart">{`${vToken.address}-${days}`}</div>
  ),
}));

describe('AssetRatesChart', () => {
  it('shows the core pool asset with the most borrows over one year by default', () => {
    renderComponent(<AssetRatesChart />);

    expect(screen.getByText(en.statsPage.rates.assetRates.title)).toBeInTheDocument();
    expect(screen.getByTestId('asset-rates-line-chart')).toHaveTextContent(`${vUsdc.address}-365`);
    expect(screen.getByText(en.apyChart.tooltipItemLabels.supplyApy)).toBeInTheDocument();
    expect(screen.getByText(en.apyChart.tooltipItemLabels.borrowApy)).toBeInTheDocument();
  });

  it('shows the asset and the period the user picks', () => {
    renderComponent(<AssetRatesChart />);

    fireEvent.click(screen.getAllByText(vUsdc.underlyingToken.symbol)[0]);
    fireEvent.click(screen.getAllByText(vXvs.underlyingToken.symbol).at(-1) as HTMLElement);
    fireEvent.click(screen.getByText(en.statsPage.historyPeriod['30d']));

    expect(screen.getByTestId('asset-rates-line-chart')).toHaveTextContent(`${vXvs.address}-30`);
  });

  it('shows the unavailable state when the core pool cannot be loaded', () => {
    (useGetPool as Mock).mockImplementation(() => ({ isLoading: false, data: undefined }));

    renderComponent(<AssetRatesChart />);

    expect(screen.getByText(en.statsPage.rates.assetRates.unavailable)).toBeInTheDocument();
    expect(screen.queryByTestId('asset-rates-line-chart')).not.toBeInTheDocument();
  });
});
