import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { chains } from '@venusprotocol/chains';
import { getRiskDashboardPriceShockStress } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';
import { formatCentsToReadableValue } from 'utilities';
import { PriceShockSimulator } from '..';

const fakeStress = {
  chainId: '97',
  shocks: [{ assetClass: 'bnb', priceChangeRatio: -0.3 }],
  asOf: null,
  totals: {
    eligibleWalletCount: 3448,
    atRiskWalletCount: 1612,
    collateralAtRiskUsdCents: '4049263797',
    eligibleCollateralUsdCents: '1520400000',
    eligibleDebtUsdCents: '1350108755',
    estimatedBadDebtUsdCents: '197839707',
  },
  page: 1,
  limit: 50,
  total: 500,
  wallets: [
    {
      address: '0x2A12f59EF51054a5C63941Cd86f5F8000D9906f5',
      comptrollerAddress: chains[ChainId.BSC_TESTNET].corePoolComptrollerContractAddress,
      bucket: 'near_miss',
      collateralUsdCents: '434419815',
      debtUsdCents: '416742145',
      healthFactorMantissa: '1191335686962978030',
      healthFactorAfterShocksMantissa: '1050000000000000000',
      badDebtUsdCents: '0',
    },
  ],
};

const getPriceField = (label: string) => screen.getByLabelText(label);

// Lets a test hold a debounced value that is older than the field values
const debouncedValue = vi.hoisted(() => ({ current: undefined as unknown }));

vi.mock('hooks/useDebounceValue', () => ({
  default: (value: unknown) => debouncedValue.current ?? value,
}));

describe('PriceShockSimulator', () => {
  afterEach(() => {
    debouncedValue.current = undefined;
  });

  beforeEach(() => {
    (getRiskDashboardPriceShockStress as Mock).mockResolvedValue(fakeStress);
  });

  it('asks for a price change and sends no request while every field is empty', () => {
    renderComponent(<PriceShockSimulator />);

    expect(screen.getByText(en.statsPage.risk.priceShock.noShock)).toBeInTheDocument();
    expect(getRiskDashboardPriceShockStress).not.toHaveBeenCalled();
  });

  it('sends the valid price changes as ratios and shows the totals and wallets', async () => {
    renderComponent(<PriceShockSimulator />);

    fireEvent.change(getPriceField(en.drawdownControls.scenarios.bnb), {
      target: { value: '-30' },
    });
    fireEvent.change(getPriceField(en.statsPage.risk.priceShock.otherAssets), {
      target: { value: '20' },
    });

    await waitFor(() =>
      expect(getRiskDashboardPriceShockStress).toHaveBeenCalledWith({
        shocks: [
          { assetClass: 'bnb', priceChangeRatio: -0.3 },
          { assetClass: 'unclassified', priceChangeRatio: 0.2 },
        ],
        includeNearMiss: false,
        page: 1,
        limit: 50,
      }),
    );
    expect(
      await screen.findByText(
        formatCentsToReadableValue({ value: fakeStress.totals.estimatedBadDebtUsdCents }),
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('3,448')).toBeInTheDocument();
    // Eligible plus near-miss collateral
    expect(
      screen.getByText(formatCentsToReadableValue({ value: '5569663797' })),
    ).toBeInTheDocument();
    // The info icon holds the collateral at risk tooltip
    expect(screen.getByText(en.statsPage.risk.collateralAtRisk).nextElementSibling).not.toBeNull();
    expect(getTableColumnTexts(en.statsPage.risk.affectedWallets.columns.pool)).toEqual([
      en.statsPage.risk.pools.corePool,
    ]);
  });

  it('shows the near-miss collateral only when the totals have no eligible collateral', async () => {
    const { eligibleCollateralUsdCents: _eligibleCollateralUsdCents, ...totalsWithoutEligible } =
      fakeStress.totals;
    (getRiskDashboardPriceShockStress as Mock).mockResolvedValue({
      ...fakeStress,
      totals: totalsWithoutEligible,
    });
    renderComponent(<PriceShockSimulator />);

    fireEvent.change(getPriceField(en.drawdownControls.scenarios.bnb), {
      target: { value: '-30' },
    });

    expect(
      await screen.findByText(
        formatCentsToReadableValue({ value: fakeStress.totals.collateralAtRiskUsdCents }),
      ),
    ).toBeInTheDocument();
  });

  it('shows no results while a value is outside the range', async () => {
    renderComponent(<PriceShockSimulator />);
    const btcField = getPriceField(en.drawdownControls.scenarios.btc);

    fireEvent.change(btcField, { target: { value: '-100' } });
    fireEvent.change(getPriceField(en.drawdownControls.scenarios.eth), {
      target: { value: '10' },
    });

    expect(btcField.closest('.border-danger')).not.toBeNull();
    expect(screen.getByText(en.statsPage.risk.priceShock.invalidPriceChange)).toBeInTheDocument();
    expect(
      screen.queryByText(en.statsPage.risk.calculator.estimatedBadDebt),
    ).not.toBeInTheDocument();

    // The debounced values still hold the invalid BTC value after the user corrects it
    debouncedValue.current = { bnb: '', btc: '-100', eth: '10', stablecoin: '', unclassified: '' };
    fireEvent.change(btcField, { target: { value: '-20' } });

    expect(
      screen.queryByText(en.statsPage.risk.priceShock.invalidPriceChange),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(en.statsPage.risk.calculator.estimatedBadDebt),
    ).not.toBeInTheDocument();
    expect(getRiskDashboardPriceShockStress).not.toHaveBeenCalled();

    debouncedValue.current = undefined;
    fireEvent.change(btcField, { target: { value: '-21' } });

    await waitFor(() =>
      expect(getRiskDashboardPriceShockStress).toHaveBeenLastCalledWith(
        expect.objectContaining({
          shocks: [
            { assetClass: 'btc', priceChangeRatio: -0.21 },
            { assetClass: 'eth', priceChangeRatio: 0.1 },
          ],
        }),
      ),
    );
    expect(getRiskDashboardPriceShockStress).toHaveBeenCalledTimes(1);
  });

  it('requests the near-miss wallets and goes back to the first page when the toggle is on', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    renderComponent(<PriceShockSimulator />);

    fireEvent.change(getPriceField(en.drawdownControls.scenarios.bnb), {
      target: { value: '-30' },
    });
    fireEvent.click(await screen.findByLabelText(en.pagination.goToNextPage));
    await waitFor(() =>
      expect(getRiskDashboardPriceShockStress).toHaveBeenLastCalledWith(
        expect.objectContaining({ includeNearMiss: false, page: 2 }),
      ),
    );

    fireEvent.click(screen.getByRole('checkbox'));

    await waitFor(() =>
      expect(getRiskDashboardPriceShockStress).toHaveBeenLastCalledWith(
        expect.objectContaining({ includeNearMiss: true, page: 1 }),
      ),
    );
    expect(
      await screen.findAllByText(en.statsPage.risk.affectedWallets.buckets.nearMiss),
    ).not.toHaveLength(0);
    expect(
      screen.getByText(en.statsPage.risk.priceShock.walletsDescriptionWithNearMiss),
    ).toBeInTheDocument();
  });

  it('goes back to the first page when a price change is edited', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    renderComponent(<PriceShockSimulator />);
    const bnbField = getPriceField(en.drawdownControls.scenarios.bnb);

    fireEvent.change(bnbField, { target: { value: '-30' } });
    fireEvent.click(await screen.findByLabelText(en.pagination.goToNextPage));
    await waitFor(() =>
      expect(getRiskDashboardPriceShockStress).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2 }),
      ),
    );

    fireEvent.change(bnbField, { target: { value: '-40' } });

    await waitFor(() =>
      expect(getRiskDashboardPriceShockStress).toHaveBeenLastCalledWith(
        expect.objectContaining({
          shocks: [{ assetClass: 'bnb', priceChangeRatio: -0.4 }],
          page: 1,
        }),
      ),
    );
  });

  it('shows placeholders and the empty state when there is no snapshot', async () => {
    (getRiskDashboardPriceShockStress as Mock).mockResolvedValue({
      ...fakeStress,
      totals: null,
      total: 0,
      wallets: [],
    });
    renderComponent(<PriceShockSimulator />);

    fireEvent.change(getPriceField(en.drawdownControls.scenarios.bnb), {
      target: { value: '-30' },
    });

    expect(await screen.findByText(en.statsPage.risk.priceShock.noData)).toBeInTheDocument();
    expect(screen.getAllByText(PLACEHOLDER_KEY)).toHaveLength(4);
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardPriceShockStress as Mock).mockRejectedValue(new Error('fake error'));
    renderComponent(<PriceShockSimulator />);

    fireEvent.change(getPriceField(en.drawdownControls.scenarios.bnb), {
      target: { value: '-30' },
    });

    expect(await screen.findByText(en.statsPage.risk.priceShock.unavailable)).toBeInTheDocument();
  });

  it('shows the time of the stress snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardPriceShockStress as Mock).mockResolvedValue({
      ...fakeStress,
      asOf: { blockNumber: '1', blockTimestamp },
    });
    renderComponent(<PriceShockSimulator />);

    fireEvent.change(getPriceField(en.drawdownControls.scenarios.bnb), {
      target: { value: '-30' },
    });

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
