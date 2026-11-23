import { render } from '@testing-library/react';

import { type TooltipPosition, type TooltipViewBox, useTooltipWidthStyle } from '..';

const CHART_LEFT_PX = 37;
const SCREEN_WIDTH_PX = 320;

const TestTooltip: React.FC<{
  minWidthPx: number;
  viewBox: TooltipViewBox;
  position?: TooltipPosition;
}> = props => {
  const { ref, style } = useTooltipWidthStyle(props);
  return <div data-testid="tooltip" ref={ref} style={style} />;
};

const renderTooltip = (props: React.ComponentProps<typeof TestTooltip>) => {
  const chart = document.createElement('div');
  chart.className = 'recharts-wrapper';
  chart.getBoundingClientRect = () => ({ left: CHART_LEFT_PX }) as DOMRect;
  document.body.appendChild(chart);

  return render(<TestTooltip {...props} />, { container: chart }).getByTestId('tooltip');
};

describe('useTooltipWidthStyle', () => {
  beforeEach(() => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(SCREEN_WIDTH_PX);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('limits the tooltip to the space between the left of the plot and the screen margin', () => {
    const tooltip = renderTooltip({ minWidthPx: 240, viewBox: { x: 72, width: 68 } });

    expect(tooltip.style.maxWidth).toBe('195px');
    expect(tooltip.style.minWidth).toBe('195px');
  });

  it('starts the space at the fixed position of the tooltip', () => {
    const tooltip = renderTooltip({
      minWidthPx: 200,
      viewBox: { x: 120, width: 140 },
      position: { x: 0 },
    });

    expect(tooltip.style.maxWidth).toBe('267px');
    expect(tooltip.style.minWidth).toBe('200px');
  });

  it('keeps the minimum width only when the tooltip is not in a chart', () => {
    const tooltip = render(
      <TestTooltip minWidthPx={240} viewBox={{ x: 72, width: 68 }} />,
    ).getByTestId('tooltip');

    expect(tooltip.style.maxWidth).toBe('');
    expect(tooltip.style.minWidth).toBe('240px');
  });
});
