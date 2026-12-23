vi.unmock('zustand');

import { act, render, screen } from '@testing-library/react';
import type { Mock } from 'vitest';

import { useStore } from 'containers/Layout/store';
import { useBreakpointUp } from 'hooks/responsive';
import ScrollToTop from '..';

vi.mock('hooks/responsive', () => ({
  useBreakpointUp: vi.fn(),
}));

describe('ScrollToTop', () => {
  afterEach(() => {
    act(() => useStore.getState().setFooterInsetPx(0));
  });

  it('moves above the footer inset on phones and back once the inset is gone', () => {
    (useBreakpointUp as Mock).mockReturnValue(false);
    render(<ScrollToTop />);
    const button = screen.getByRole('button');

    expect(button.style.bottom).toBe('');

    act(() => useStore.getState().setFooterInsetPx(180));
    expect(button.style.bottom).toBe('180px');

    act(() => useStore.getState().setFooterInsetPx(0));
    expect(button.style.bottom).toBe('');
  });

  it('keeps its position on wider screens', () => {
    (useBreakpointUp as Mock).mockReturnValue(true);
    render(<ScrollToTop />);

    act(() => useStore.getState().setFooterInsetPx(180));

    expect(screen.getByRole('button').style.bottom).toBe('');
  });
});
