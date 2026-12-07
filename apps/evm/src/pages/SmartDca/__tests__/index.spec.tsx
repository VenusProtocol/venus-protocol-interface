import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { useGetSmartDcaPairs, useGetSmartDcaPlans } from 'clients/api';
import { useAuthModal } from 'libs/wallet';
import { getSmartDcaMockData } from 'testUtils/getSmartDcaMockData';
import { renderComponent } from 'testUtils/render';
import { formatSmartDcaDate, groupSmartDcaPairsByAsset } from 'utilities';

import SmartDca from '..';

describe('SmartDca page', () => {
  beforeEach(async () => {
    const { pairsData, plansData } = await getSmartDcaMockData();

    (useGetSmartDcaPairs as Mock).mockImplementation(() => ({ data: pairsData, isLoading: false }));
    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
      data: { ...plansData, plans: [] },
      isLoading: false,
    }));
  });

  it('shows the landing preview when the account has no plans', () => {
    renderComponent(<SmartDca />);

    expect(screen.getByText('Grow Your Crypto Month by Month')).toBeInTheDocument();
    expect(screen.getByText('Plan preview')).toBeInTheDocument();
    expect(screen.getByText('How it works')).toBeInTheDocument();
    expect(screen.getByText('Start a new plan')).toBeInTheDocument();
  });

  it('flags a deposit below the minimum', async () => {
    const { container } = renderComponent(<SmartDca />);
    const input = container.querySelector('#smart-dca-preview-amount') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '5' } });

    await waitFor(() =>
      expect(screen.getByText(/Amount is below the minimum of/)).toBeInTheDocument(),
    );
  });

  it('shows an error instead of the preview when plans fail to load', () => {
    const refetch = vi.fn();

    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
      data: undefined,
      error: new Error('Request failed'),
      isLoading: false,
      refetch,
    }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(screen.queryByText('Plan preview')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refetch).toHaveBeenCalled();
  });

  it('shows the plans when the account has plans', async () => {
    const { plansData } = await getSmartDcaMockData();

    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({ data: plansData, isLoading: false }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(screen.getByRole('heading', { name: 'Your plans' })).toBeInTheDocument();
    expect(screen.getByText('Total deposited')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Add plan' }).length).toBeGreaterThan(0);
  });

  it('shows the PnL as a percentage of the total deposited', async () => {
    const { plansData } = await getSmartDcaMockData();

    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({ data: plansData, isLoading: false }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(screen.queryByText(/interest \+ price change/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'PnL' }));
    expect(screen.getByText('+2.28% · interest + price change')).toBeInTheDocument();
  });

  it('does not say no buys yet for a plan with buys when prices are missing', async () => {
    const { plansData } = await getSmartDcaMockData();
    const plans = plansData.plans
      .filter(plan => !!plan.avgCostTokens)
      .slice(0, 1)
      .map(plan => ({ ...plan, avgCostCents: undefined }));

    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
      data: { ...plansData, plans },
      isLoading: false,
    }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(screen.queryByText('No buys yet')).not.toBeInTheDocument();
  });

  it('shows the buy time, not the settlement time, for a completed plan', async () => {
    const { plansData } = await getSmartDcaMockData();
    const [firstPlan] = plansData.plans;
    const buyDate = new Date('2026-12-15T16:00:00Z');
    const settledDate = new Date('2026-12-15T21:15:26Z');
    const completedPlan = {
      ...firstPlan,
      status: 'matured' as const,
      nextBuyDate: undefined,
      lastBuyDate: settledDate,
      pair: { ...firstPlan.pair, nextBuyDate: buyDate },
    };

    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
      data: { ...plansData, plans: [completedPlan] },
      isLoading: false,
    }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    const buyTime = formatSmartDcaDate(buyDate, 'time');
    const settledTime = formatSmartDcaDate(settledDate, 'time');

    expect(document.body.textContent).toContain(`each month · ${buyTime}`);
    expect(document.body.textContent).not.toContain(`each month · ${settledTime}`);
  });

  it('says a buy is in progress only while one of the user pairs is locked', async () => {
    const { pairsData, plansData } = await getSmartDcaMockData();
    const [activePlan] = plansData.plans;
    const userPair = { ...activePlan.pair, isLocked: false };
    const otherPairs = pairsData.pairs
      .filter(pair => pair.pairId !== userPair.pairId)
      .map(pair => ({ ...pair, isLocked: true }));

    (useGetSmartDcaPairs as Mock).mockImplementation(() => ({
      data: { ...pairsData, pairs: [userPair, ...otherPairs] },
      isLoading: false,
    }));
    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
      data: {
        ...plansData,
        plans: [{ ...activePlan, status: 'active' as const, pair: userPair }],
      },
      isLoading: false,
    }));

    const { rerender } = renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(screen.queryByText(/buy in progress/)).not.toBeInTheDocument();

    const lockedUserPair = { ...userPair, isLocked: true };
    (useGetSmartDcaPairs as Mock).mockImplementation(() => ({
      data: { ...pairsData, pairs: [lockedUserPair, ...otherPairs] },
      isLoading: false,
    }));
    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
      data: {
        ...plansData,
        plans: [{ ...activePlan, status: 'active' as const, pair: lockedUserPair }],
      },
      isLoading: false,
    }));
    rerender(<SmartDca />);

    expect(screen.getAllByText(/buy in progress/).length).toBeGreaterThan(0);
  });

  it('opens a new plan from the Your plans header', async () => {
    const { pairsData, plansData } = await getSmartDcaMockData();

    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({ data: plansData, isLoading: false }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    fireEvent.click(screen.getByRole('button', { name: 'New plan' }));

    expect(
      await screen.findByText(`New ${pairsData.pairs[0].assetToken.symbol} plan`),
    ).toBeInTheDocument();
  });

  it('pages a long list of plans in an asset group', async () => {
    const { plansData } = await getSmartDcaMockData();
    const [firstPlan] = plansData.plans;
    const plans = Array.from({ length: 12 }, (_, index) => ({
      ...firstPlan,
      planId: `${1000 + index}`,
    }));

    (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
      data: { ...plansData, plans },
      isLoading: false,
    }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(screen.getAllByText(/1 - 10 out of 12/).length).toBeGreaterThan(0);
  });

  it('opens a new plan paying with the clicked stablecoin', async () => {
    const { pairsData } = await getSmartDcaMockData();
    const [firstGroup] = groupSmartDcaPairsByAsset(pairsData.pairs.filter(pair => pair.isEnabled));
    const pair = firstGroup.pairs[firstGroup.pairs.length - 1];

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });
    fireEvent.click(screen.getAllByRole('button', { name: pair.stableToken.symbol })[0]);

    await waitFor(() =>
      expect(document.body.textContent).toContain(`APYs (${pair.stableToken.symbol} `),
    );
  });

  it('blocks new plans on a paused pair', async () => {
    const { pairsData } = await getSmartDcaMockData();
    const [firstGroup] = groupSmartDcaPairsByAsset(pairsData.pairs);
    const pausedPair = firstGroup.pairs[0];

    (useGetSmartDcaPairs as Mock).mockImplementation(() => ({
      data: {
        ...pairsData,
        pairs: pairsData.pairs.map(pair =>
          pair.assetToken.address === firstGroup.assetToken.address
            ? { ...pair, isPaused: pair.pairId === pausedPair.pairId }
            : pair,
        ),
      },
      isLoading: false,
    }));

    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(
      screen.getAllByRole('button', { name: pausedPair.stableToken.symbol })[0],
    ).toBeDisabled();

    fireEvent.click(screen.getAllByRole('button', { name: 'Start plan' })[0]);

    await waitFor(() => expect(document.body.textContent).toMatch(/APYs \(/));
    expect(document.body.textContent).not.toContain(`APYs (${pausedPair.stableToken.symbol} `);
  });

  it('asks a disconnected user to connect before starting a plan', () => {
    const openAuthModalMock = vi.fn();

    (useAuthModal as Mock).mockImplementation(() => ({
      isAuthModalOpen: false,
      openAuthModal: openAuthModalMock,
      closeAuthModal: vi.fn(),
    }));

    renderComponent(<SmartDca />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Start plan' })[0]);

    expect(openAuthModalMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/New .* plan/)).not.toBeInTheDocument();
  });
});
