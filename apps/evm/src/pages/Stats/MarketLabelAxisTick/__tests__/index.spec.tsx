import type { Mock } from 'vitest';

import { useIsSmDown } from 'hooks/responsive';
import { renderComponent } from 'testUtils/render';
import { MarketLabelAxisTick } from '..';

vi.mock('hooks/responsive', () => ({
  useIsSmDown: vi.fn(),
}));

const renderTick = (value: string) =>
  renderComponent(
    <svg>
      <MarketLabelAxisTick x={100} y={20} payload={{ value }} />
    </svg>,
  );

const getLineTexts = (container: HTMLElement) =>
  [...container.querySelectorAll('tspan')].map(tspan => tspan.textContent);

describe('MarketLabelAxisTick', () => {
  it('puts the pool name on a second line on a phone', () => {
    (useIsSmDown as Mock).mockReturnValue(true);

    const { container } = renderTick('QQQB (bStock index)');

    expect(getLineTexts(container)).toEqual(['QQQB', '(bStock index)']);
  });

  it('keeps the label on one line on a wide screen', () => {
    (useIsSmDown as Mock).mockReturnValue(false);

    const { container } = renderTick('QQQB (bStock index)');

    expect(getLineTexts(container)).toEqual(['QQQB (bStock index)']);
  });

  it('keeps a label without a pool name on one line', () => {
    (useIsSmDown as Mock).mockReturnValue(true);

    const { container } = renderTick('USDT');

    expect(getLineTexts(container)).toEqual(['USDT']);
  });
});
