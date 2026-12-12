import { screen } from '@testing-library/react';

import fakeAccountAddress from '__mocks__/models/address';
import { smartDcaPlanDetails } from '__mocks__/models/smartDca';
import { formatToSmartDcaPlan } from 'clients/api/queries/getSmartDca/formatToSmartDcaPlan';
import { getSmartDcaMockData } from 'testUtils/getSmartDcaMockData';
import { renderComponent } from 'testUtils/render';
import type { SmartDcaPlan } from 'types';

import { MainStep } from '..';

vi.mock('components/Tooltip', () => ({
  Tooltip: ({ children, content }: { children: React.ReactNode; content: React.ReactNode }) => (
    <div>
      <div>{content}</div>
      {children}
    </div>
  ),
}));

const HOUR_MS = 60 * 60 * 1000;

let plan: SmartDcaPlan;

const renderLockedPlan = (nextBuyDate: Date) =>
  renderComponent(
    <MainStep
      plan={{
        ...plan,
        isInCurrentRound: true,
        nextBuyDate,
        pair: { ...plan.pair, isLocked: true },
      }}
      isPaused={false}
      onCancel={vi.fn()}
      onTopUp={vi.fn()}
      onWithdraw={vi.fn()}
    />,
    { accountAddress: fakeAccountAddress },
  );

describe('MainStep', () => {
  beforeEach(async () => {
    const { pairsData } = await getSmartDcaMockData();
    const apiPlan = smartDcaPlanDetails[smartDcaPlanDetails.length - 1];

    plan = formatToSmartDcaPlan({
      apiPlan,
      apiBuys: apiPlan.buys,
      pairs: pairsData.pairs,
    }) as SmartDcaPlan;
  });

  it('shows the estimated settlement while it is still ahead', () => {
    renderLockedPlan(new Date(Date.now() - HOUR_MS));

    expect(screen.getAllByText(/Est\. settlement/)).toHaveLength(2);
    expect(screen.queryByText(/taking longer than usual/)).not.toBeInTheDocument();
  });

  it('drops the estimated settlement once it has passed', () => {
    renderLockedPlan(new Date(Date.now() - 9 * HOUR_MS));

    expect(screen.getAllByText(/It's taking longer than usual\./)).toHaveLength(2);
    expect(screen.queryByText(/Est\. settlement/)).not.toBeInTheDocument();
  });
});
