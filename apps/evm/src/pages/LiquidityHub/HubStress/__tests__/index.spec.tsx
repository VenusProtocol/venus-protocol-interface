import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getLiquidityHubStress } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { HubStress } from '..';
import { coreSource, fakeStress, liquidityHub } from '../__testUtils__/fakeStress';

vi.mock('@radix-ui/react-slider', () => ({
  Root: ({
    value = [0],
    max = 100,
    onValueChange,
  }: {
    value?: number[];
    max?: number;
    onValueChange?: (value: number[]) => void;
  }) => (
    <input
      data-testid="slider"
      type="range"
      max={max}
      value={value[0]}
      onChange={event => onValueChange?.([Number(event.currentTarget.value)])}
    />
  ),
  Track: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Range: () => <div />,
  Thumb: () => <div />,
}));

describe('HubStress', () => {
  it('shows the totals at the default drawdown (30%) and marks uncovered resources', async () => {
    (getLiquidityHubStress as Mock).mockResolvedValue(fakeStress);

    renderComponent(<HubStress liquidityHub={liquidityHub} />);

    await waitFor(() => expect(screen.getAllByText('$30').length).toBeGreaterThan(0));
    expect(screen.getAllByText('$3').length).toBeGreaterThan(0);
    expect(screen.getAllByText(en.liquidityHub.stress.notCovered).length).toBeGreaterThan(0);
    // The legend lists covered resources only, the table lists all of them
    expect(screen.getAllByText(coreSource.name)).toHaveLength(
      screen.getAllByText('0x22...2222').length + 1,
    );
    expect(getLiquidityHubStress).toHaveBeenCalledWith({
      hubAddress: liquidityHub.vhToken.address,
      scenario: 'all',
    });
  });

  it('reads the point at the slider value, with no new request', async () => {
    (getLiquidityHubStress as Mock).mockResolvedValue(fakeStress);

    renderComponent(<HubStress liquidityHub={liquidityHub} />);
    await waitFor(() => expect(screen.getAllByText('$30').length).toBeGreaterThan(0));

    fireEvent.change(screen.getByTestId('slider'), { target: { value: '80' } });

    await waitFor(() => expect(screen.getAllByText('$80').length).toBeGreaterThan(0));
    expect(getLiquidityHubStress).toHaveBeenCalledTimes(1);
  });

  it('requests the selected scenario', async () => {
    (getLiquidityHubStress as Mock).mockResolvedValue(fakeStress);

    renderComponent(<HubStress liquidityHub={liquidityHub} />);

    fireEvent.click(screen.getByText(en.drawdownControls.scenarios.btc));

    await waitFor(() =>
      expect(getLiquidityHubStress).toHaveBeenCalledWith(
        expect.objectContaining({ scenario: 'btc' }),
      ),
    );
  });

  it('shows the no-data message and no totals when there is no risk data yet', async () => {
    (getLiquidityHubStress as Mock).mockResolvedValue({
      ...fakeStress,
      riskAsOf: null,
      resources: fakeStress.resources.map(resource => ({ ...resource, points: null })),
    });

    renderComponent(<HubStress liquidityHub={liquidityHub} />);

    await waitFor(() =>
      expect(screen.getByText(en.liquidityHub.stress.noData)).toBeInTheDocument(),
    );
    expect(screen.queryByText(en.liquidityHub.stress.totalStressedBadDebt)).not.toBeInTheDocument();
    expect(screen.queryByText(en.liquidityHub.stress.notCovered)).not.toBeInTheDocument();
  });

  it('shows the unavailable state when the request fails', async () => {
    (getLiquidityHubStress as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<HubStress liquidityHub={liquidityHub} />);

    await waitFor(() =>
      expect(screen.getByText(en.liquidityHub.stress.unavailable)).toBeInTheDocument(),
    );
  });
});
