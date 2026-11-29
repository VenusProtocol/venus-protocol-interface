import { fireEvent, screen, waitFor } from '@testing-library/react';
import { tokens } from '@venusprotocol/chains';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { useGetSmartDcaPairs, useGetSmartDcaPlans } from 'clients/api';
import { getSmartDcaPairs } from 'clients/api/queries/getSmartDcaPairs';
import { getSmartDcaPlans } from 'clients/api/queries/getSmartDcaPlans';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';

import SmartDca from '..';

const mockData = async ({ withPlans }: { withPlans: boolean }) => {
  const pairsData = await getSmartDcaPairs({ tokens: tokens[ChainId.BSC_TESTNET] });
  const plansData = await getSmartDcaPlans({ pairs: pairsData.pairs });

  (useGetSmartDcaPairs as Mock).mockImplementation(() => ({ data: pairsData, isLoading: false }));
  (useGetSmartDcaPlans as Mock).mockImplementation(() => ({
    data: withPlans ? plansData : { ...plansData, plans: [] },
    isLoading: false,
  }));
};

describe('SmartDca page', () => {
  it('shows the landing preview when the account has no plans', async () => {
    await mockData({ withPlans: false });
    renderComponent(<SmartDca />);

    expect(screen.getByText('Grow Your Crypto Month by Month')).toBeInTheDocument();
    expect(screen.getByText('Plan preview')).toBeInTheDocument();
    expect(screen.getByText('How it works')).toBeInTheDocument();
    expect(screen.getByText('Start a new plan')).toBeInTheDocument();
  });

  it('flags a deposit below the minimum', async () => {
    await mockData({ withPlans: false });
    const { container } = renderComponent(<SmartDca />);
    const input = container.querySelector('#smart-dca-preview-amount') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '5' } });

    await waitFor(() =>
      expect(screen.getByText(/Amount is below the minimum of/)).toBeInTheDocument(),
    );
  });

  it('shows the plans when the account has plans', async () => {
    await mockData({ withPlans: true });
    renderComponent(<SmartDca />, { accountAddress: fakeAccountAddress });

    expect(screen.getByRole('heading', { name: 'Your plans' })).toBeInTheDocument();
    expect(screen.getByText('Total deposited')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Add plan' }).length).toBeGreaterThan(0);
  });
});
