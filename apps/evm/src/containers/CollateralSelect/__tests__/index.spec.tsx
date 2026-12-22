import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { busd, eth, usdc, usdt, ust, vai, vrt, xvs } from '__mocks__/models/tokens';
import { fakeAsset, fakeWethAsset } from 'containers/MarketForm/SupplyForm/__testUtils__/fakeData';
import { defaultUserChainSettings, useUserChainSettings } from 'hooks/useUserChainSettings';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';

import { CollateralSelect } from '..';

const { useBreakpointUpMock } = vi.hoisted(() => ({ useBreakpointUpMock: vi.fn(() => false) }));

vi.mock('hooks/responsive', async () => ({
  ...(await vi.importActual<typeof import('hooks/responsive')>('hooks/responsive')),
  useBreakpointUp: useBreakpointUpMock,
}));

const ethAsset = {
  ...fakeAsset,
  vToken: {
    ...fakeAsset.vToken,
    address: '0x1111111111111111111111111111111111111111' as const,
    underlyingToken: eth,
  },
};

const options = [
  { asset: ethAsset, token: eth },
  { asset: fakeWethAsset, token: fakeWethAsset.vToken.underlyingToken },
  { asset: fakeWethAsset, token: eth },
];

const manyOptions = [xvs, vai, vrt, usdc, usdt, busd, ust].map((token, index) => ({
  asset: {
    ...fakeAsset,
    vToken: {
      ...fakeAsset.vToken,
      address: `0x${String(index + 1).padStart(40, '0')}` as const,
      underlyingToken: token,
    },
  },
  token,
}));

const getRowLabels = () =>
  screen
    .getAllByRole('button')
    .flatMap(button => button.querySelector('.truncate')?.textContent ?? []);

const openPanel = () =>
  fireEvent.click(screen.getByRole('button', { name: en.lite.collateralSelect.ariaLabel }));

const typeQuery = (query: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: en.lite.filters.searchCollateral }), {
    target: { value: query },
  });

describe('CollateralSelect', () => {
  beforeEach(() => {
    useBreakpointUpMock.mockReturnValue(false);
  });

  it('names a row after its market only in the list when the token differs from it', () => {
    renderComponent(<CollateralSelect options={options} value={options[2]} onChange={vi.fn()} />);

    const trigger = screen.getByRole('button', { name: en.lite.collateralSelect.ariaLabel });
    expect(trigger).toHaveTextContent(/^ETH$/);

    fireEvent.click(trigger);

    const rowLabels = new Set(
      screen
        .getAllByRole('button')
        .flatMap(button => button.querySelector('.truncate')?.textContent ?? []),
    );

    expect(rowLabels).toEqual(new Set(['ETH', 'WETH', 'ETH (WETH market)']));
  });

  describe('when a gated collateral is picked', () => {
    const gatedOption = { asset: { ...fakeWethAsset, isGated: true }, token: eth };
    const gatedOptions = [options[0], gatedOption];

    const pickGatedOption = () => {
      fireEvent.click(screen.getByRole('button', { name: en.lite.collateralSelect.ariaLabel }));
      fireEvent.click(screen.getAllByText('ETH (WETH market)')[0]);
    };

    it('asks for acknowledgement before selecting it', async () => {
      const onChange = vi.fn();
      renderComponent(
        <CollateralSelect options={gatedOptions} value={gatedOptions[0]} onChange={onChange} />,
      );

      pickGatedOption();

      expect(await screen.findByText(en.gatedAssetAcknowledgementModal.title)).toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();

      fireEvent.click(
        screen.getByRole('button', { name: en.gatedAssetAcknowledgementModal.acceptButtonLabel }),
      );

      expect(onChange).toHaveBeenCalledWith(gatedOption);
    });

    it('keeps the current collateral when the acknowledgement is rejected', async () => {
      const onChange = vi.fn();
      renderComponent(
        <CollateralSelect options={gatedOptions} value={gatedOptions[0]} onChange={onChange} />,
      );

      pickGatedOption();

      fireEvent.click(
        await screen.findByRole('button', {
          name: en.gatedAssetAcknowledgementModal.rejectButtonLabel,
        }),
      );

      await waitFor(() =>
        expect(screen.queryByText(en.gatedAssetAcknowledgementModal.title)).not.toBeInTheDocument(),
      );
      expect(onChange).not.toHaveBeenCalled();
    });

    it('selects it directly once the acknowledgement was given', () => {
      (useUserChainSettings as Mock).mockReturnValue([
        { ...defaultUserChainSettings, doNotShowGatedAssetModal: true },
        vi.fn(),
      ]);
      const onChange = vi.fn();
      renderComponent(
        <CollateralSelect options={gatedOptions} value={gatedOptions[0]} onChange={onChange} />,
      );

      pickGatedOption();

      expect(onChange).toHaveBeenCalledWith(gatedOption);
      expect(screen.queryByText(en.gatedAssetAcknowledgementModal.title)).not.toBeInTheDocument();
    });
  });

  it('shows no search field when there are 6 options or fewer', () => {
    renderComponent(<CollateralSelect options={options} value={options[0]} onChange={vi.fn()} />);

    openPanel();

    expect(
      screen.queryByRole('textbox', { name: en.lite.filters.searchCollateral }),
    ).not.toBeInTheDocument();
  });

  describe('when there are more than 6 options', () => {
    it('lists starts-with matches first, then contains matches, ignoring case and spaces', () => {
      renderComponent(
        <CollateralSelect options={manyOptions} value={manyOptions[0]} onChange={vi.fn()} />,
      );

      openPanel();
      expect(getRowLabels()).toEqual(['XVS', 'VAI', 'VRT', 'USDC', 'USDT', 'BUSD', 'UST']);

      typeQuery('  uS ');

      expect(getRowLabels()).toEqual(['USDC', 'USDT', 'UST', 'BUSD']);
    });

    it('shows the no results row and restores the list when the search is cleared', () => {
      renderComponent(
        <CollateralSelect options={manyOptions} value={manyOptions[0]} onChange={vi.fn()} />,
      );

      openPanel();
      typeQuery('zzz');

      expect(screen.getByText(en.multiSelect.noResults)).toBeInTheDocument();
      expect(getRowLabels()).toEqual([]);

      fireEvent.click(screen.getByRole('button', { name: en.multiSelect.clearSearch }));

      expect(getRowLabels()).toHaveLength(manyOptions.length);
    });

    it('selects the clicked row and closes the panel', () => {
      const onChange = vi.fn();
      renderComponent(
        <CollateralSelect options={manyOptions} value={manyOptions[0]} onChange={onChange} />,
      );

      openPanel();
      typeQuery('busd');
      fireEvent.click(screen.getByText('BUSD'));

      expect(onChange).toHaveBeenCalledWith(manyOptions[5]);
      expect(
        screen.queryByRole('textbox', { name: en.lite.filters.searchCollateral }),
      ).not.toBeInTheDocument();
    });

    it('focuses the search on desktop', () => {
      useBreakpointUpMock.mockReturnValue(true);
      renderComponent(
        <CollateralSelect options={manyOptions} value={manyOptions[0]} onChange={vi.fn()} />,
      );

      openPanel();

      expect(screen.getByRole('textbox', { name: en.lite.filters.searchCollateral })).toHaveFocus();
    });

    it('does not focus the search on mobile', () => {
      renderComponent(
        <CollateralSelect options={manyOptions} value={manyOptions[0]} onChange={vi.fn()} />,
      );

      openPanel();

      expect(
        screen.getByRole('textbox', { name: en.lite.filters.searchCollateral }),
      ).not.toHaveFocus();
    });
  });
});
