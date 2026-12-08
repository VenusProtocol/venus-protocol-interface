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
});
