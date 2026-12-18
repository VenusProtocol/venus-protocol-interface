import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { DailyTooltip } from '..';

describe('DailyTooltip', () => {
  it('shows the counts with thousands separators', () => {
    renderComponent(
      <DailyTooltip
        active
        payload={[
          {
            payload: {
              day: '2026-12-04',
              count: 2906,
              debtRepaidUsdCents: '100',
              collateralSeizedUsdCents: '110',
              activeLiquidators: '1200',
            },
          },
        ]}
      />,
    );

    expect(screen.getByText('2,906')).toBeInTheDocument();
    expect(screen.getByText('1,200')).toBeInTheDocument();
  });
});
