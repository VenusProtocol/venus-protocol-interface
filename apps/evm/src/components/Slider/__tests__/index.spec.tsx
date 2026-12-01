import { fireEvent, screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Slider } from '..';

vi.mock('@radix-ui/react-slider', () => ({
  Root: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Track: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Range: () => <div />,
  Thumb: ({
    children,
    onMouseEnter,
  }: {
    children?: React.ReactNode;
    onMouseEnter?: () => void;
  }) => (
    <div data-testid="slider-thumb" onMouseEnter={onMouseEnter}>
      {children}
    </div>
  ),
}));

describe('Slider', () => {
  it('shows the track position in percent on hover by default', () => {
    renderComponent(<Slider value={30} onChange={vi.fn()} max={80} step={1} />);

    fireEvent.mouseEnter(screen.getByTestId('slider-thumb'));

    expect(screen.getByText('38%')).toBeInTheDocument();
  });

  it('shows the custom label on hover', () => {
    renderComponent(
      <Slider value={30} onChange={vi.fn()} max={80} step={1} valueIndicatorLabel="30%" />,
    );

    fireEvent.mouseEnter(screen.getByTestId('slider-thumb'));

    expect(screen.getByText('30%')).toBeInTheDocument();
  });
});
