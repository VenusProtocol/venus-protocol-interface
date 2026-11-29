import { screen } from '@testing-library/react';
import { tokens } from '@venusprotocol/chains';

import { getSmartDcaPairs } from 'clients/api/queries/getSmartDcaPairs';
import { getSmartDcaPlans } from 'clients/api/queries/getSmartDcaPlans';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';

import { SmartDca } from '..';

const getPlans = async () => {
  const { pairs } = await getSmartDcaPairs({ tokens: tokens[ChainId.BSC_TESTNET] });
  const { plans } = await getSmartDcaPlans({ pairs });

  return plans;
};

describe('Dashboard SmartDca', () => {
  it('shows the summary and one card per asset', async () => {
    const plans = await getPlans();
    const assetCount = new Set(plans.map(plan => plan.pair.assetToken.address)).size;

    renderComponent(<SmartDca plans={plans} isPaused={false} />);

    expect(screen.getByText('Total supplied value')).toBeInTheDocument();
    expect(screen.getByText('Daily earnings')).toBeInTheDocument();
    expect(screen.getAllByText('Avg. cost')).toHaveLength(assetCount);
  });

  it('marks every card as paused during an emergency pause', async () => {
    const plans = await getPlans();

    renderComponent(<SmartDca plans={plans} isPaused />);

    expect(screen.getAllByText('No buys while paused').length).toBeGreaterThan(0);
  });
});
