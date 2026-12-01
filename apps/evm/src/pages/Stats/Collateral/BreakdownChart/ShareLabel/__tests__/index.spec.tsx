import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { ShareLabel } from '..';

describe('ShareLabel', () => {
  it('renders a share below 0.01% as one text node', () => {
    renderComponent(
      <svg>
        <ShareLabel x={0} y={0} width={10} height={10} value={0.00001} />
      </svg>,
    );

    expect(screen.getByText('< 0.01%')).toBeInTheDocument();
  });

  it('places the label after the end of the bar', () => {
    renderComponent(
      <svg>
        <ShareLabel x={20} y={4} width={100} height={20} value={0.25} />
      </svg>,
    );

    const label = screen.getByText('25%');
    expect(label).toHaveAttribute('x', '126');
    expect(label).toHaveAttribute('y', '14');
  });
});
