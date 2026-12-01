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
    expect(screen.getByText('Jan 31, 2026')).toBeInTheDocument();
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

  it('splits a long list into columns of at most 17 rows', () => {
    const payload = Array.from({ length: 51 }, (_, index) => ({
      dataKey: `0x${index}`,
      value: index + 1,
      color: '#fff',
      payload: datum,
    }));

    renderComponent(
      <HistoricalTooltip
        active
        payload={payload}
        getMarketLabel={marketAddress => marketAddress}
        othersLabel="Others"
      />,
    );

    const rows = screen.getAllByText(/^0x\d+$/);
    expect(rows).toHaveLength(51);
    expect(
      rows[0].closest<HTMLElement>('[style*="grid-template-rows"]')?.style.gridTemplateRows,
    ).toBe('repeat(17, auto)');
  });

  it('adds the rows past the column limit into the others row', () => {
    const payload = [
      ...Array.from({ length: 50 }, (_, index) => ({
        dataKey: `0x${index}`,
        value: 100 + index,
        color: '#fff',
        payload: datum,
      })),
      { dataKey: OTHERS_KEY, value: 1, color: '#000', payload: datum },
    ];

    renderComponent(
      <HistoricalTooltip
        active
        payload={payload}
        getMarketLabel={marketAddress => marketAddress}
        othersLabel="Others"
        maxColumnCount={2}
      />,
    );

    const rows = screen.getAllByText(/^0x\d+$/);
    expect(rows).toHaveLength(33);
    expect(
      rows[0].closest<HTMLElement>('[style*="grid-template-rows"]')?.style.gridTemplateRows,
    ).toBe('repeat(17, auto)');
    // The 17 smallest markets (100 to 116) and the others row (1)
    const othersLabel = screen.getByText('Others');
    expect(othersLabel.parentElement?.nextSibling?.textContent).toBe('$1.83K');
    // Keeps the color of the others area
    expect((othersLabel.previousSibling as HTMLElement).style.backgroundColor).toBe('rgb(0, 0, 0)');
  });
});
