import { screen } from '@testing-library/react';
import { BarChart } from 'recharts';
import type { Mock } from 'vitest';

import { t } from 'libs/translations';
import { renderComponent } from 'testUtils/render';
import { NearLiquidationShareChart } from '..';
import { TOP_ASSET_COUNT } from '../../../../constants';
import type { StablecoinDebtRow } from '../../types';

vi.mock('recharts', async importOriginal => ({
  ...(await importOriginal<typeof import('recharts')>()),
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => children,
  BarChart: vi.fn(() => null),
}));

const createRows = (count: number): StablecoinDebtRow[] =>
  Array.from({ length: count }, (_, index) => ({
    marketAddress: `0x${index}`,
    label: `Market ${index}`,
    stablecoinDebtUsdCents: '1000',
    stablecoinDebtDollars: 10,
    nearLiquidationUsdCents: '100',
    nearLiquidationShare: index / 100,
    withinTenPercentDropUsdCents: null,
  }));

const getChartLabels = () =>
  (BarChart as unknown as Mock).mock.lastCall?.[0].data.map((row: StablecoinDebtRow) => row.label);

describe('NearLiquidationShareChart', () => {
  it('shows the rows with the highest share and how many there are in total', () => {
    const totalCount = TOP_ASSET_COUNT + 2;

    renderComponent(<NearLiquidationShareChart rows={createRows(totalCount)} />);

    expect(getChartLabels()).toEqual(
      Array.from({ length: TOP_ASSET_COUNT }, (_, index) => `Market ${totalCount - 1 - index}`),
    );
    expect(
      screen.getByText(
        t('statsPage.risk.stablecoinDebtRisk.topOfCount', {
          topCount: TOP_ASSET_COUNT,
          totalCount,
        }),
      ),
    ).toBeInTheDocument();
  });

  it('shows every row and no count up to the limit', () => {
    const { container } = renderComponent(
      <NearLiquidationShareChart rows={createRows(TOP_ASSET_COUNT)} />,
    );

    expect(getChartLabels()).toHaveLength(TOP_ASSET_COUNT);
    expect(container.querySelector('p')).toBeNull();
  });
});
