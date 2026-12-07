import { screen } from '@testing-library/react';

import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { renderComponent } from 'testUtils/render';
import { CurveTooltip } from '..';

describe('CurveTooltip', () => {
  it('shows the collateral at risk of the point', () => {
    renderComponent(
      <CurveTooltip
        active
        payload={[
          {
            payload: {
              drawdownPercentage: 30,
              collateralAtRiskUsdCents: '15500',
              collateralAtRiskDollars: 155,
            },
          },
        ]}
      />,
    );

    expect(screen.getByText('$155')).toBeInTheDocument();
  });

  it('shows a placeholder when the point has no value', () => {
    renderComponent(
      <CurveTooltip
        active
        payload={[
          {
            payload: {
              drawdownPercentage: 30,
              collateralAtRiskUsdCents: null,
              collateralAtRiskDollars: null,
            },
          },
        ]}
      />,
    );

    expect(screen.getByText(PLACEHOLDER_KEY)).toBeInTheDocument();
  });
});
