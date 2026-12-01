import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { StressTooltip } from '..';
import { makePoints } from '../../../__testUtils__/fakeStress';

const rows = [{ id: '0x1-0x2', resourceName: 'Venus USDC', points: makePoints(1) }];

describe('StressTooltip', () => {
  it('shows the drawdown and the bad debt of each resource at that drawdown', () => {
    renderComponent(<StressTooltip rows={rows} active label={30} />);

    expect(screen.getByText('30%')).toBeInTheDocument();
    expect(screen.getByText('Venus USDC')).toBeInTheDocument();
    expect(screen.getByText('$3')).toBeInTheDocument();
  });

  it('renders nothing when inactive', () => {
    const { container } = renderComponent(<StressTooltip rows={rows} label={30} />);

    expect(container).toBeEmptyDOMElement();
  });
});
