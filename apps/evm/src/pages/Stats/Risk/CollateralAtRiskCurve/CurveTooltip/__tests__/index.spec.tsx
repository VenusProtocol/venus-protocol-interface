import { screen } from '@testing-library/react';

import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { CurveTooltip } from '..';

const getValueOfItem = (label: string) => screen.getByText(label).nextElementSibling?.textContent;

describe('CurveTooltip', () => {
  it('shows the eligible, near-miss and total collateral at risk of the point', () => {
    renderComponent(
      <CurveTooltip
        active
        payload={[
          {
            payload: {
              drawdownPercentage: 30,
              eligibleCollateralUsdCents: '40000',
              eligibleCollateralDollars: 400,
              nearMissCollateralUsdCents: '15500',
              nearMissCollateralDollars: 155,
              collateralAtRiskUsdCents: '55500',
              collateralAtRiskDollars: 555,
            },
          },
        ]}
      />,
    );

    expect(getValueOfItem(en.statsPage.risk.affectedWallets.buckets.eligible)).toBe('$400');
    expect(getValueOfItem(en.statsPage.risk.affectedWallets.buckets.nearMiss)).toBe('$155');
    expect(getValueOfItem(en.statsPage.risk.collateralAtRisk)).toBe('$555');
  });

  it('leaves out the eligible row when the point has no eligible collateral', () => {
    renderComponent(
      <CurveTooltip
        active
        payload={[
          {
            payload: {
              drawdownPercentage: 30,
              eligibleCollateralUsdCents: null,
              eligibleCollateralDollars: null,
              nearMissCollateralUsdCents: '15500',
              nearMissCollateralDollars: 155,
              collateralAtRiskUsdCents: '15500',
              collateralAtRiskDollars: 155,
            },
          },
        ]}
      />,
    );

    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.buckets.eligible),
    ).not.toBeInTheDocument();
    expect(getValueOfItem(en.statsPage.risk.affectedWallets.buckets.nearMiss)).toBe('$155');
    expect(getValueOfItem(en.statsPage.risk.collateralAtRisk)).toBe('$155');
  });

  it('shows only the total collateral at risk when the point has no split', () => {
    renderComponent(
      <CurveTooltip
        active
        payload={[
          {
            payload: {
              drawdownPercentage: 30,
              eligibleCollateralUsdCents: null,
              eligibleCollateralDollars: null,
              nearMissCollateralUsdCents: null,
              nearMissCollateralDollars: null,
              collateralAtRiskUsdCents: '15500',
              collateralAtRiskDollars: 155,
            },
          },
        ]}
      />,
    );

    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.buckets.eligible),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.buckets.nearMiss),
    ).not.toBeInTheDocument();
    expect(getValueOfItem(en.statsPage.risk.collateralAtRisk)).toBe('$155');
  });
});
