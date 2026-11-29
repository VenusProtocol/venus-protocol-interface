import { fireEvent, screen } from '@testing-library/react';
import { tokens } from '@venusprotocol/chains';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { useGetSmartDcaPlan } from 'clients/api';
import { getSmartDcaPairs } from 'clients/api/queries/getSmartDcaPairs';
import { getSmartDcaPlan } from 'clients/api/queries/getSmartDcaPlan';
import { renderComponent } from 'testUtils/render';
import { ChainId, type SmartDcaPlan } from 'types';

import { ManageDcaPlanModal } from '..';

const config = {
  isPaused: false,
  feeRatePercentage: new BigNumber(0),
  maxSlippagePercentage: new BigNumber(0.1),
  minBuys: 2,
  maxBuys: 60,
};

const getPlan = async () => {
  const { pairs } = await getSmartDcaPairs({ tokens: tokens[ChainId.BSC_TESTNET] });
  const { result } = await import('__mocks__/models/smartDca').then(module => ({
    result: module.smartDcaPlans,
  }));
  const { plan } = await getSmartDcaPlan({ planId: result[result.length - 1].planId, pairs });

  return plan as SmartDcaPlan;
};

const renderModal = (plan: SmartDcaPlan, isPaused = false) => {
  (useGetSmartDcaPlan as Mock).mockImplementation(() => ({ data: { plan } }));

  return renderComponent(
    <ManageDcaPlanModal
      isOpen
      planId={plan.planId}
      config={{ ...config, isPaused }}
      handleClose={vi.fn()}
    />,
    { accountAddress: fakeAccountAddress },
  );
};

describe('ManageDcaPlanModal', () => {
  it('shows the plan stats and asks before cancelling', async () => {
    const plan = await getPlan();
    renderModal(plan);

    expect(screen.getByText('Total bought')).toBeInTheDocument();
    expect(screen.getByText('PnL')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel plan' }));

    expect(screen.getByText(/Cancel and get back/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep plan' })).toBeInTheDocument();
  });

  it('locks top up and cancel for a plan in the running buy', async () => {
    const plan = await getPlan();
    renderModal({ ...plan, isInCurrentRound: true, pair: { ...plan.pair, isLocked: true } });

    expect(screen.getByRole('button', { name: /Cancel plan/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Top up/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Withdraw$/ })).toBeEnabled();
  });

  it('disables every action while paused', async () => {
    const plan = await getPlan();
    renderModal(plan, true);

    expect(screen.getByText('All actions paused')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Withdraw$/ })).toBeDisabled();
  });
});
