import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import {
  type GetRiskDashboardDrawdownCurveResponse,
  getRiskDashboardAffectedWallets,
  getRiskDashboardDrawdownCurve,
} from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { DrawdownCalculator } from '..';

vi.mock('../PoolDrawdownTable', () => ({
  PoolDrawdownTable: ({
    scenario,
    drawdownPercentage,
    definition,
  }: { scenario: string; drawdownPercentage: number; definition: string }) => (
    <div data-testid="pool-drawdown-table">{`${scenario}-${drawdownPercentage}-${definition}`}</div>
  ),
}));

vi.mock('@radix-ui/react-slider', () => ({
  Root: ({
    value = [0],
    max = 100,
    onValueChange,
  }: {
    value?: number[];
    max?: number;
    onValueChange?: (value: number[]) => void;
  }) => (
    <input
      data-testid="slider"
      type="range"
      max={max}
      value={value[0]}
      onChange={event => onValueChange?.([Number(event.currentTarget.value)])}
    />
  ),
  Track: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Range: () => <div />,
  Thumb: () => <div />,
}));

const fakeAsOf = { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' };

const fakeCurve: GetRiskDashboardDrawdownCurveResponse = {
  chainId: '56',
  scenario: 'all',
  asOf: fakeAsOf,
  points: Array.from({ length: 81 }, (_, index) => ({
    drawdownRatio: index / 100,
    eligibleWalletCount: 1000 + index,
    atRiskWalletCount: 2000 + index,
    collateralAtRiskUsdCents: String((index + 1) * 1000),
    eligibleCollateralUsdCents: String((index + 1) * 2000),
    eligibleDebtUsdCents: '0',
    estimatedBadDebtUsdCents: String((index + 1) * 100),
    calibratedAtRiskWalletCount: 300 + index,
    calibratedCollateralAtRiskUsdCents: String((index + 1) * 500),
    eligibleAboveOneDollarWalletCount: 500 + index,
    eligibleAboveOneDollarCollateralUsdCents: String((index + 1) * 400),
    eligibleAboveOneDollarDebtUsdCents: '0',
    badDebtAboveSupplyUsdCents: String((index + 1) * 50),
    deprecatedBadDebtAboveSupplyUsdCents: '700',
  })),
};

const fakeAffectedWallets = {
  chainId: '56',
  scenario: 'all',
  drawdownRatio: 0.3,
  asOf: fakeCurve.asOf,
  page: 1,
  limit: 50,
  total: 0,
  wallets: [],
};

describe('DrawdownCalculator', () => {
  beforeEach(() => {
    (getRiskDashboardDrawdownCurve as Mock).mockResolvedValue(fakeCurve);
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue(fakeAffectedWallets);
  });

  it('shows the values of the point at the default drawdown (30%)', async () => {
    renderComponent(<DrawdownCalculator />);

    await waitFor(() => expect(screen.getByText('$31')).toBeInTheDocument());
    // Eligible ($620) plus near-miss ($310) collateral
    expect(screen.getByText('$930')).toBeInTheDocument();
    // The info icon holds the collateral at risk tooltip
    expect(screen.getByText(en.statsPage.risk.collateralAtRisk).nextElementSibling).not.toBeNull();
    expect(screen.getByText('1,030')).toBeInTheDocument();
    expect(screen.getByText('2,030')).toBeInTheDocument();
    expect(getRiskDashboardDrawdownCurve).toHaveBeenCalledWith({ scenario: 'all' });
  });

  it('shows the calibrated figures and passes the definition on when the switch is on Calibrated', async () => {
    renderComponent(<DrawdownCalculator />);
    await waitFor(() => expect(screen.getByText('$31')).toBeInTheDocument());

    fireEvent.click(screen.getByText(en.statsPage.risk.definitions.calibrated));

    expect(screen.getByText(en.statsPage.risk.calculator.badDebt)).toBeInTheDocument();
    expect(screen.getByText('$15.5')).toBeInTheDocument();
    // Calibrated collateral at risk, with the liquidatable wallets
    expect(screen.getByText('$155')).toBeInTheDocument();
    expect(screen.queryByText('$930')).not.toBeInTheDocument();
    expect(screen.getByText('530')).toBeInTheDocument();
    expect(screen.getByText('330')).toBeInTheDocument();
    expect(screen.getByTestId('pool-drawdown-table')).toHaveTextContent('all-30-calibrated');
    // The info icon holds the deprecated bad debt tooltip
    expect(
      screen.getByText(en.statsPage.risk.calculator.badDebt).nextElementSibling,
    ).not.toBeNull();

    fireEvent.click(screen.getByText(en.statsPage.risk.definitions.venus));

    expect(screen.getByText(en.statsPage.risk.calculator.estimatedBadDebt)).toBeInTheDocument();
    expect(screen.getByText('$31')).toBeInTheDocument();
    // No info icon next to the label
    expect(
      screen.getByText(en.statsPage.risk.calculator.estimatedBadDebt).nextElementSibling,
    ).toBeNull();
  });

  it('hides the deprecated bad debt tooltip when the amount is zero', async () => {
    (getRiskDashboardDrawdownCurve as Mock).mockResolvedValue({
      ...fakeCurve,
      points: fakeCurve.points.map(point => ({
        ...point,
        deprecatedBadDebtAboveSupplyUsdCents: '0',
      })),
    });
    renderComponent(<DrawdownCalculator />);
    await waitFor(() => expect(screen.getByText('$31')).toBeInTheDocument());

    fireEvent.click(screen.getByText(en.statsPage.risk.definitions.calibrated));

    expect(screen.getByText(en.statsPage.risk.calculator.badDebt).nextElementSibling).toBeNull();
  });

  it('shows the near-miss collateral only when the slot has no eligible collateral', async () => {
    (getRiskDashboardDrawdownCurve as Mock).mockResolvedValue({
      ...fakeCurve,
      points: fakeCurve.points.map(point => ({ ...point, eligibleCollateralUsdCents: null })),
    });
    renderComponent(<DrawdownCalculator />);
    await waitFor(() => expect(screen.getByText('$31')).toBeInTheDocument());

    expect(screen.getByText('$310')).toBeInTheDocument();
  });

  it('shows a placeholder for the calibrated collateral at risk when the slot has none', async () => {
    (getRiskDashboardDrawdownCurve as Mock).mockResolvedValue({
      ...fakeCurve,
      points: fakeCurve.points.map(point => ({
        ...point,
        calibratedCollateralAtRiskUsdCents: null,
      })),
    });
    renderComponent(<DrawdownCalculator />);
    await waitFor(() => expect(screen.getByText('$31')).toBeInTheDocument());

    fireEvent.click(screen.getByText(en.statsPage.risk.definitions.calibrated));

    // The first match is the cell, the second the curve legend
    expect(
      screen.getAllByText(en.statsPage.risk.collateralAtRisk)[0].parentElement?.nextElementSibling,
    ).toHaveTextContent(PLACEHOLDER_KEY);
    expect(screen.queryByText(en.statsPage.risk.noData)).not.toBeInTheDocument();
  });

  it('shows the time of the curve snapshot', async () => {
    renderComponent(<DrawdownCalculator />);

    expect(
      await screen.findByText(
        t('statsPage.updatedAt', { date: new Date(fakeAsOf.blockTimestamp) }),
      ),
    ).toBeInTheDocument();
  });

  it('reads the next point when the slider moves, with no new curve request', async () => {
    renderComponent(<DrawdownCalculator />);
    await waitFor(() => expect(screen.getByText('$31')).toBeInTheDocument());

    fireEvent.change(screen.getByTestId('slider'), { target: { value: '80' } });

    await waitFor(() => expect(screen.getByText('$81')).toBeInTheDocument());
    expect(screen.getByText('1,080')).toBeInTheDocument();
    expect(getRiskDashboardDrawdownCurve).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenLastCalledWith(
        expect.objectContaining({ drawdownRatio: 0.8 }),
      ),
    );
  });

  it('passes the selected asset class and drawdown to the pool table', async () => {
    renderComponent(<DrawdownCalculator />);
    expect(screen.getByTestId('pool-drawdown-table')).toHaveTextContent('all-30-venus');

    fireEvent.click(screen.getByText(en.drawdownControls.scenarios.btc));
    fireEvent.change(screen.getByTestId('slider'), { target: { value: '50' } });

    await waitFor(() =>
      expect(screen.getByTestId('pool-drawdown-table')).toHaveTextContent('btc-50-venus'),
    );
  });

  it('requests the curve of the selected asset class', async () => {
    renderComponent(<DrawdownCalculator />);

    fireEvent.click(screen.getByText(en.drawdownControls.scenarios.btc));

    await waitFor(() =>
      expect(getRiskDashboardDrawdownCurve).toHaveBeenCalledWith({ scenario: 'btc' }),
    );
  });

  it('requests the affected wallets at the selected drawdown', async () => {
    renderComponent(<DrawdownCalculator />);

    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenCalledWith({
        scenario: 'all',
        drawdownRatio: 0.3,
        includeNearMiss: false,
        page: 1,
        limit: 10,
      }),
    );
    expect(await screen.findByText(en.statsPage.risk.affectedWallets.noData)).toBeInTheDocument();
  });

  it('goes back to the first page of wallets when the asset class changes', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      ...fakeAffectedWallets,
      total: 500,
    });

    renderComponent(<DrawdownCalculator />, {
      routerInitialEntries: ['/?affectedWalletsPage=3'],
    });

    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenCalledWith(
        expect.objectContaining({ page: 3 }),
      ),
    );

    fireEvent.click(screen.getByText(en.drawdownControls.scenarios.btc));

    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenLastCalledWith(
        expect.objectContaining({ scenario: 'btc', page: 1 }),
      ),
    );
  });

  it('requests the near-miss wallets and goes back to the first page when the toggle is on', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      ...fakeAffectedWallets,
      total: 500,
    });

    renderComponent(<DrawdownCalculator />, {
      routerInitialEntries: ['/?affectedWalletsPage=3'],
    });

    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenCalledWith(
        expect.objectContaining({ includeNearMiss: false, page: 3 }),
      ),
    );

    fireEvent.click(screen.getByRole('checkbox'));

    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenLastCalledWith(
        expect.objectContaining({ includeNearMiss: true, page: 1 }),
      ),
    );
    expect(
      screen.getByText(
        en.statsPage.risk.affectedWallets.descriptionWithNearMiss.replace(
          '{{drawdownPercentage}}',
          '30',
        ),
      ),
    ).toBeInTheDocument();
  });

  it('goes back to the first page of wallets when the slider moves', async () => {
    (getRiskDashboardAffectedWallets as Mock).mockResolvedValue({
      ...fakeAffectedWallets,
      total: 500,
    });

    renderComponent(<DrawdownCalculator />, {
      routerInitialEntries: ['/?affectedWalletsPage=3'],
    });

    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenCalledWith(
        expect.objectContaining({ page: 3 }),
      ),
    );

    fireEvent.change(screen.getByTestId('slider'), { target: { value: '50' } });

    await waitFor(() =>
      expect(getRiskDashboardAffectedWallets).toHaveBeenLastCalledWith(
        expect.objectContaining({ drawdownRatio: 0.5, page: 1 }),
      ),
    );
  });

  it('shows the empty state when the API has no snapshot yet', async () => {
    (getRiskDashboardDrawdownCurve as Mock).mockResolvedValue({
      ...fakeCurve,
      asOf: null,
      points: [],
    });

    renderComponent(<DrawdownCalculator />);

    await waitFor(() => expect(screen.getByText(en.statsPage.risk.noData)).toBeInTheDocument());
  });
});
