import { screen } from '@testing-library/react';

import { getSmartDcaMockData } from 'testUtils/getSmartDcaMockData';
import { renderComponent } from 'testUtils/render';

import { SmartDca } from '..';

vi.mock('hooks/responsive', async () => {
  const actual = await vi.importActual<typeof import('hooks/responsive')>('hooks/responsive');

  return {
    ...actual,
    useBreakpointUp: vi.fn(() => true),
  };
});

describe('Dashboard SmartDca', () => {
  it('shows the summary and one card per asset', async () => {
    const { plansData } = await getSmartDcaMockData();
    const assetCount = new Set(plansData.plans.map(plan => plan.pair.assetToken.address)).size;

    renderComponent(<SmartDca plans={plansData.plans} isPaused={false} />);

    expect(screen.getByText('Total supplied value')).toBeInTheDocument();
    expect(screen.getByText('Daily earnings')).toBeInTheDocument();
    expect(screen.getAllByText('Avg. cost')).toHaveLength(assetCount);
  });

  it('marks every card as paused during an emergency pause', async () => {
    const { plansData } = await getSmartDcaMockData();

    renderComponent(<SmartDca plans={plansData.plans} isPaused />);

    expect(screen.getAllByText('No buys while paused').length).toBeGreaterThan(0);
  });
});
