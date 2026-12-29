import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { ChartLegend } from '..';

describe('ChartLegend', () => {
  it('shows the label of each series', () => {
    renderComponent(
      <ChartLegend
        items={[
          { key: 'supply', label: 'Supply APY', color: 'blue' },
          { key: 'borrow', label: 'Borrow APY', color: 'red' },
        ]}
      />,
    );

    expect(screen.getByText('Supply APY')).toBeInTheDocument();
    expect(screen.getByText('Borrow APY')).toBeInTheDocument();
  });

  it('shows the value of a series when there is one', () => {
    renderComponent(
      <ChartLegend items={[{ key: 'btcb', label: 'BTCB', color: 'blue', value: '42.50%' }]} />,
    );

    expect(screen.getByText('42.50%')).toBeInTheDocument();
  });
});
