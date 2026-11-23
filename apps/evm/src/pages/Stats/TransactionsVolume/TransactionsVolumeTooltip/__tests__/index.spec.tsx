import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { TransactionsVolumeTooltip } from '..';

describe('TransactionsVolumeTooltip', () => {
  it('shows the day of the bar', () => {
    renderComponent(
      <TransactionsVolumeTooltip
        active
        label="2026-12-14"
        payload={[{ dataKey: 'mint', value: 1500, color: '#fff' }]}
      />,
    );

    expect(screen.getByText('Dec 14, 2026')).toBeInTheDocument();
  });
});
