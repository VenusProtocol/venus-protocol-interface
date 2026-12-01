import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { StressLegend } from '..';
import { makePoints } from '../../__testUtils__/fakeStress';

describe('StressLegend', () => {
  it('shows one entry per row, in order', () => {
    renderComponent(
      <StressLegend
        rows={[
          { id: '0x1-0x2', resourceName: 'Venus USDC', points: makePoints(1) },
          { id: '0x3-0x4', resourceName: 'Fluid USD Coin', points: makePoints(1) },
        ]}
      />,
    );

    const labels = screen.getAllByText(/Venus USDC|Fluid USD Coin/).map(node => node.textContent);
    expect(labels).toEqual(['Venus USDC', 'Fluid USD Coin']);
  });
});
