import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { DistributionTooltip } from '..';

describe('DistributionTooltip', () => {
  it('shows the count with thousands separators', () => {
    renderComponent(
      <DistributionTooltip
        active
        payload={[
          {
            payload: {
              marketAddress: '0x00000000000000000000000000000000000000aa',
              symbol: 'BTCB',
              valueDollars: 1,
              count: '1702',
              valueUsdCents: '100',
            },
          },
        ]}
      />,
    );

    expect(screen.getByText('1,702')).toBeInTheDocument();
  });
});
