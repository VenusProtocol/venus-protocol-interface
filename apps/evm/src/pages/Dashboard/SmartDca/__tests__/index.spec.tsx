import { screen } from '@testing-library/react';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { HIDDEN_BALANCE_KEY, PLACEHOLDER_KEY } from 'constants/placeholders';
import { defaultUserChainSettings, useUserChainSettings } from 'hooks/useUserChainSettings';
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

  it('shows a placeholder summary when a plan balance has no price', async () => {
    const { plansData } = await getSmartDcaMockData();
    const [firstPlan, ...otherPlans] = plansData.plans;

    const { container } = renderComponent(
      <SmartDca
        plans={[{ ...firstPlan, holdingCents: undefined }, ...otherPlans]}
        isPaused={false}
      />,
    );

    expect(container.textContent).toContain(`Total supplied value${PLACEHOLDER_KEY}`);
    expect(container.textContent).toContain(`Daily earnings${PLACEHOLDER_KEY}`);
  });

  it('marks every card as paused during an emergency pause', async () => {
    const { plansData } = await getSmartDcaMockData();

    renderComponent(<SmartDca plans={plansData.plans} isPaused />);

    expect(screen.getAllByText('No buys while paused').length).toBeGreaterThan(0);
  });

  it('hides Earned and the next buy amount in hide mode', async () => {
    (useUserChainSettings as Mock).mockReturnValue([
      { ...defaultUserChainSettings, doNotShowUserBalances: true },
      vi.fn(),
    ]);
    const { plansData } = await getSmartDcaMockData();

    renderComponent(<SmartDca plans={plansData.plans} isPaused={false} />, {
      accountAddress: fakeAccountAddress,
    });

    expect(screen.queryByText(/≈ \$/)).not.toBeInTheDocument();
    expect(screen.queryByText(/^[+-]\$/)).not.toBeInTheDocument();
    expect(screen.getAllByText(HIDDEN_BALANCE_KEY).length).toBeGreaterThan(0);
  });
});
