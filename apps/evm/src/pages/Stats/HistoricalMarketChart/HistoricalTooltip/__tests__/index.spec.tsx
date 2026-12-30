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

  it('uses as many columns as fit in the chart and adds the other rows into the others row', () => {
    const payload = [
      ...Array.from({ length: 50 }, (_, index) => ({
        dataKey: `0x${index}`,
        value: 100 + index,
        color: '#fff',
        payload: datum,
      })),
      { dataKey: OTHERS_KEY, value: 1, color: '#000', payload: datum },
    ];

    // The tooltip reads the position of the chart around it
    renderComponent(
      <div className="recharts-wrapper">
        <HistoricalTooltip
          active
          payload={payload}
          getMarketLabel={marketAddress => marketAddress}
          othersLabel="Others"
          viewBox={{ x: 0, width: 450 }}
        />
      </div>,
    );

    const rows = screen.getAllByText(/^0x\d+$/);
    expect(rows).toHaveLength(33);
    expect(
      rows[0].closest<HTMLElement>('[style*="grid-template-rows"]')?.style.gridTemplateRows,
    ).toBe('repeat(17, auto)');
    expect(rows[0].closest<HTMLElement>('[style*="max-width"]')?.style.maxWidth).toBe('450px');
    // The 17 smallest markets (100 to 116) and the others row (1)
    const othersLabel = screen.getByText('Others');
    expect(othersLabel.parentElement?.nextSibling?.textContent).toBe('$1.83K');
    // Keeps the color of the others area
    expect((othersLabel.previousSibling as HTMLElement).style.backgroundColor).toBe('rgb(0, 0, 0)');
  });

  it('uses one column no wider than a narrow chart', () => {
    const payload = Array.from({ length: 20 }, (_, index) => ({
      dataKey: `0x${index}`,
      value: 100 + index,
      color: '#fff',
      payload: datum,
    }));

    // The tooltip reads the position of the chart around it
    renderComponent(
      <div className="recharts-wrapper">
        <HistoricalTooltip
          active
          payload={payload}
          getMarketLabel={marketAddress => marketAddress}
          othersLabel="Others"
          viewBox={{ x: 0, width: 180 }}
        />
      </div>,
    );

    const grid = screen
      .getAllByText(/^0x\d+$/)[0]
      .closest<HTMLElement>('[style*="grid-template-columns"]');
    expect(grid?.style.gridTemplateColumns).toBe('repeat(1, minmax(0, 1fr))');
    const container = grid?.parentElement;
    expect(container?.style.minWidth).toBe('180px');
    expect(container?.style.maxWidth).toBe('180px');
  });

  it('uses the space up to the screen edge for its columns', () => {
    const clientWidthSpy = vi
      .spyOn(document.documentElement, 'clientWidth', 'get')
      .mockReturnValue(500);
    const payload = Array.from({ length: 30 }, (_, index) => ({
      dataKey: `0x${index}`,
      value: 100 + index,
      color: '#fff',
      payload: datum,
    }));

    renderComponent(
      <div className="recharts-wrapper">
        <HistoricalTooltip
          active
          payload={payload}
          getMarketLabel={marketAddress => marketAddress}
          othersLabel="Others"
          viewBox={{ x: 0, width: 180 }}
        />
      </div>,
    );

    const grid = screen
      .getAllByText(/^0x\d+$/)[0]
      .closest<HTMLElement>('[style*="grid-template-columns"]');
    expect(grid?.style.gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))');
    expect(grid?.parentElement?.style.maxWidth).toBe('484px');

    clientWidthSpy.mockRestore();
  });
});
