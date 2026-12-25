import { fireEvent, screen, within } from '@testing-library/react';
import { useHasHoverPointer } from 'hooks/responsive';
import type { Mock } from 'vitest';

import { renderComponent } from 'testUtils/render';

import { useSwitchChain } from 'libs/wallet';
import { ChainId } from 'types';

import { chains } from '@venusprotocol/chains';
import { ChainSelect } from '..';
import { SunsetModal } from '../SunsetIndicator';
import { useSunsetModalStore } from '../sunsetModalStore';

vi.mock('hooks/responsive', async () => ({
  ...(await vi.importActual('hooks/responsive')),
  useHasHoverPointer: vi.fn(() => true),
}));

vi.unmock('zustand');

const modalDescription = /^Support for this chain ends on/;

const getOption = (chainId: ChainId) => {
  fireEvent.click(screen.getAllByRole('button')[0]);

  return screen
    .getAllByRole('button')
    .find(button => within(button).queryByText(chains[chainId].name)) as HTMLElement;
};

const clickSunsetIcon = (chainId: ChainId) =>
  fireEvent.click(getOption(chainId).querySelector('svg') as SVGElement);

describe('ChainSelect', () => {
  it('renders without crashing', () => {
    renderComponent(<ChainSelect />);
  });

  it('calls the right method on chain change', () => {
    const switchChainMock = vi.fn();

    (useSwitchChain as Mock).mockImplementation(() => ({
      switchChain: switchChainMock,
    }));

    const { container } = renderComponent(<ChainSelect />);

    // Change select value
    fireEvent.change(container.querySelector('input') as HTMLInputElement, {
      target: { value: ChainId.SEPOLIA },
    });

    expect(switchChainMock).toHaveBeenCalledTimes(1);
    expect(switchChainMock).toHaveBeenCalledWith({
      chainId: ChainId.SEPOLIA,
    });
  });

  describe('sunset icon', () => {
    const switchChainMock = vi.fn();

    beforeEach(() => {
      switchChainMock.mockClear();
      useSunsetModalStore.setState({ isOpen: false });
      (useSwitchChain as Mock).mockImplementation(() => ({ switchChain: switchChainMock }));
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('switches chain and opens the pop-up on devices that can hover', () => {
      (useHasHoverPointer as Mock).mockReturnValue(true);

      renderComponent(
        <>
          <ChainSelect />
          <SunsetModal />
        </>,
      );

      clickSunsetIcon(ChainId.ARBITRUM_SEPOLIA);

      expect(switchChainMock).toHaveBeenCalledTimes(1);
      expect(switchChainMock).toHaveBeenCalledWith({ chainId: ChainId.ARBITRUM_SEPOLIA });
      expect(screen.getAllByText(modalDescription)).toHaveLength(1);
    });

    it('hides the tooltip as soon as the pointer leaves the icon', async () => {
      vi.stubGlobal(
        'ResizeObserver',
        class {
          observe() {}
          unobserve() {}
          disconnect() {}
        },
      );
      (useHasHoverPointer as Mock).mockReturnValue(true);

      renderComponent(<ChainSelect />);

      const icon = getOption(ChainId.ARBITRUM_SEPOLIA).querySelector('svg') as SVGElement;

      fireEvent.pointerMove(icon);

      expect(await screen.findByRole('tooltip')).toBeInTheDocument();

      fireEvent.pointerOut(icon);

      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('only opens the pop-up on touch devices', () => {
      (useHasHoverPointer as Mock).mockReturnValue(false);

      renderComponent(
        <>
          <ChainSelect />
          <SunsetModal />
        </>,
      );

      clickSunsetIcon(ChainId.ARBITRUM_SEPOLIA);

      expect(switchChainMock).not.toHaveBeenCalled();
      expect(screen.getAllByText(modalDescription)).toHaveLength(1);
    });

    it('switches chain when the rest of the row is tapped on touch devices', () => {
      (useHasHoverPointer as Mock).mockReturnValue(false);

      renderComponent(
        <>
          <ChainSelect />
          <SunsetModal />
        </>,
      );

      fireEvent.click(getOption(ChainId.ARBITRUM_SEPOLIA));

      expect(switchChainMock).toHaveBeenCalledTimes(1);
      expect(switchChainMock).toHaveBeenCalledWith({ chainId: ChainId.ARBITRUM_SEPOLIA });
      expect(screen.getAllByText(modalDescription)).toHaveLength(1);
    });
  });
});
