import { screen } from '@testing-library/react';
import BigNumber from 'bignumber.js';

import { busd, xvs } from '__mocks__/models/tokens';
import { renderComponent } from 'testUtils/render';
import { getSmartDcaProjection } from 'utilities';

import { PlanProjection } from '..';

const firstBuyDate = new Date('2026-12-15T00:00:00Z');
const extraLabel = 'Est. extra XVS bought';

const renderProjection = (projection?: ReturnType<typeof getSmartDcaProjection>) =>
  renderComponent(
    <PlanProjection
      stableToken={busd}
      assetToken={xvs}
      months={10}
      firstBuyDate={firstBuyDate}
      projection={projection}
      fixText="Enter an amount to see your plan."
      extraLabel={extraLabel}
    />,
  );

const getExtraValue = () => screen.getByText(extraLabel).nextElementSibling;

describe('PlanProjection', () => {
  it('does not show the empty extra amount in green', () => {
    renderProjection();

    expect(getExtraValue()).toHaveTextContent('-');
    expect(getExtraValue()).not.toHaveClass('text-success');
  });

  it('shows a positive extra amount in green', () => {
    renderProjection(
      getSmartDcaProjection({
        depositTokens: new BigNumber(10000),
        months: 10,
        firstBuyDate,
        nowDate: new Date('2026-12-01T00:00:00Z'),
        stableApyPercentage: new BigNumber(4.86),
        assetApyPercentage: new BigNumber(0.15),
        feeRatePercentage: new BigNumber(0),
        stablePriceCents: new BigNumber(100),
        assetPriceCents: new BigNumber(1000),
      }),
    );

    expect(getExtraValue()).toHaveClass('text-success');
  });
});
