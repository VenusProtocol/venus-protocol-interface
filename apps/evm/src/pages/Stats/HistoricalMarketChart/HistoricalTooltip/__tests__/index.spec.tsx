import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { HistoricalTooltip } from '..';
import { OTHERS_KEY, TOTAL_KEY } from '../../constants';

const datum = { timestamp: Date.UTC(2026, 0, 31), blockNumber: '1', total: 1500 };

describe('HistoricalTooltip', () => {
  it('shows only the total in the total view', () => {
    renderComponent(
      <HistoricalTooltip
        active
        payload={[{ dataKey: TOTAL_KEY, value: 1500, color: '#fff', payload: datum }]}
        getMarketLabel={vi.fn()}
        othersLabel="Others"
      />,
    );

    expect(screen.getAllByText('$1.5K')).toHaveLength(1);
    expect(screen.queryByText(TOTAL_KEY)).not.toBeInTheDocument();
  });

  it('shows the label of each market and the others row', () => {
    const marketAddress = '0xd43e18D5568E544aA98b2EB1f3039f4a24267B7c';
    const getMarketLabel = vi.fn(() => 'USDC (BPN Loan)');

    renderComponent(
      <HistoricalTooltip
        active
        payload={[
          { dataKey: marketAddress, value: 1000, color: '#fff', payload: datum },
          { dataKey: OTHERS_KEY, value: 500, color: '#fff', payload: datum },
        ]}
        getMarketLabel={getMarketLabel}
        othersLabel="Others"
      />,
    );

    expect(screen.getByText('USDC (BPN Loan)')).toBeInTheDocument();
    expect(screen.getByText('Others')).toBeInTheDocument();
    expect(getMarketLabel).toHaveBeenCalledWith(marketAddress);
  });
});
