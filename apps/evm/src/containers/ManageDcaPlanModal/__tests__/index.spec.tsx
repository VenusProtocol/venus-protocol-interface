import { fireEvent, screen } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import { useLocation } from 'react-router';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { smartDcaPlanDetails } from '__mocks__/models/smartDca';
import { useCancelSmartDcaPlan, useGetSmartDcaPlan } from 'clients/api';
import { formatToSmartDcaPlan } from 'clients/api/queries/getSmartDca/formatToSmartDcaPlan';
import { PAGE_CONTAINER_ID } from 'constants/layout';
import { getSmartDcaMockData } from 'testUtils/getSmartDcaMockData';
import { renderComponent } from 'testUtils/render';
import type { SmartDcaPlan } from 'types';

import { ManageDcaPlanModal } from '..';

const config = {
  isPaused: false,
  feeRatePercentage: new BigNumber(0),
  maxSlippagePercentage: new BigNumber(0.1),
  minBuys: 2,
  maxBuys: 60,
};

let plan: SmartDcaPlan;

const LocationSearch: React.FC = () => (
  <span data-testid="location-search">{useLocation().search}</span>
);

describe('ManageDcaPlanModal', () => {
  beforeEach(async () => {
    const { pairsData } = await getSmartDcaMockData();
    const apiPlan = smartDcaPlanDetails[smartDcaPlanDetails.length - 1];
    const mockPlan = formatToSmartDcaPlan({
      apiPlan,
      apiBuys: apiPlan.buys,
      pairs: pairsData.pairs,
    });

    plan = mockPlan as SmartDcaPlan;
    (useGetSmartDcaPlan as Mock).mockImplementation(() => ({ data: { plan } }));
  });

  it('shows the plan stats and asks before cancelling', () => {
    renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={vi.fn()} />,
      { accountAddress: fakeAccountAddress },
    );

    expect(screen.getByText('Total bought')).toBeInTheDocument();
    expect(screen.getByText('PnL')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel plan' }));

    expect(screen.getByText(/Cancel and get back/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep plan' })).toBeInTheDocument();
  });

  it('shows a PnL loss under one cent in red', () => {
    (useGetSmartDcaPlan as Mock).mockImplementation(() => ({
      data: { plan: { ...plan, pnlCents: new BigNumber(-0.0001) } },
    }));

    renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={vi.fn()} />,
      { accountAddress: fakeAccountAddress },
    );

    const pnlValue = screen.getByText('PnL').nextElementSibling;

    expect(pnlValue).toHaveTextContent('< $0.01');
    expect(pnlValue).toHaveClass('text-danger');
  });

  it('clears the history page when closed so the next plan opens on page 1', () => {
    const handleClose = vi.fn();

    renderComponent(
      <>
        <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={handleClose} />
        <LocationSearch />
      </>,
      { accountAddress: fakeAccountAddress, routerInitialEntries: ['/?dcaHistoryPage=2&tab=1'] },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('location-search')).toHaveTextContent(/^\?tab=1$/);
  });

  it('locks top up and cancel for a plan in the running buy', () => {
    (useGetSmartDcaPlan as Mock).mockImplementation(() => ({
      data: { plan: { ...plan, isInCurrentRound: true, pair: { ...plan.pair, isLocked: true } } },
    }));

    renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={vi.fn()} />,
      { accountAddress: fakeAccountAddress },
    );

    expect(screen.getByRole('button', { name: /Cancel plan/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Top up/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Withdraw$/ })).toBeEnabled();
  });

  it('reports a refused cancel instead of failing silently', () => {
    renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={vi.fn()} />,
      { accountAddress: fakeAccountAddress },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cancel plan' }));

    expect(useCancelSmartDcaPlan).toHaveBeenCalledWith(
      expect.objectContaining({ onError: expect.any(Function) }),
    );
  });

  it('shows the same next buy amount in the top up summary', () => {
    (useGetSmartDcaPlan as Mock).mockImplementation(() => ({
      data: { plan: { ...plan, nextBuyTokens: new BigNumber(500) } },
    }));

    renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={vi.fn()} />,
      { accountAddress: fakeAccountAddress },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Top up' }));

    expect(screen.getAllByText(/≈ 500\.00 USDT/)).toHaveLength(2);
  });

  it('closes when the plan has ended before it loaded', () => {
    const handleClose = vi.fn();
    (useGetSmartDcaPlan as Mock).mockImplementation(() => ({ data: { plan: undefined } }));

    renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={handleClose} />,
      { accountAddress: fakeAccountAddress },
    );

    expect(handleClose).toHaveBeenCalled();
  });

  it('keeps showing a plan that ends while open', () => {
    const handleClose = vi.fn();
    const { rerender } = renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={handleClose} />,
      { accountAddress: fakeAccountAddress },
    );

    (useGetSmartDcaPlan as Mock).mockImplementation(() => ({ data: { plan: undefined } }));
    rerender(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={handleClose} />,
    );

    expect(handleClose).not.toHaveBeenCalled();
    expect(screen.getByText('Total bought')).toBeInTheDocument();
  });

  it('disables every action while paused', () => {
    renderComponent(
      <ManageDcaPlanModal
        isOpen
        planId={plan.planId}
        config={{ ...config, isPaused: true }}
        handleClose={vi.fn()}
      />,
      { accountAddress: fakeAccountAddress },
    );

    expect(screen.getByText('All actions paused')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Withdraw$/ })).toBeDisabled();
  });

  it('pages the history without scrolling the page behind the dialog', () => {
    const doneBuy = { ...plan.buys[0], status: 'done' as const };
    const buys = Array.from({ length: 6 }, (_, index) => ({
      ...doneBuy,
      buyIndex: index,
      date: new Date(doneBuy.date.getTime() - index * 86400000),
    }));
    (useGetSmartDcaPlan as Mock).mockImplementation(() => ({ data: { plan: { ...plan, buys } } }));

    const pageContainer = document.createElement('div');
    pageContainer.id = PAGE_CONTAINER_ID;
    pageContainer.scrollTo = vi.fn();
    document.body.appendChild(pageContainer);
    const { scrollIntoView: originalScrollIntoView } = Element.prototype;
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    renderComponent(
      <ManageDcaPlanModal isOpen planId={plan.planId} config={config} handleClose={vi.fn()} />,
      { accountAddress: fakeAccountAddress },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Go to next page' }));

    expect(pageContainer.scrollTo).not.toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    pageContainer.remove();
    Element.prototype.scrollIntoView = originalScrollIntoView;
  });
});
