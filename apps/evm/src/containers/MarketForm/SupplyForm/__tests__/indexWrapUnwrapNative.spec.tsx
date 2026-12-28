import { fireEvent, waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { eth } from '__mocks__/models/tokens';
import { renderComponent } from 'testUtils/render';

import { useGetGasPrice, useGetPool, useSupply } from 'clients/api';
import { selectToken } from 'components/SelectTokenTextField/__testUtils__/testUtils';
import { getTokenTextFieldTestId } from 'components/SelectTokenTextField/testIdGetters';
import { type UseIsFeatureEnabledInput, useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { en } from 'libs/translations';
import { type Asset, type AssetBalanceMutation, ChainId } from 'types';

import MAX_UINT256 from 'constants/maxUint256';
import { replaceAssetsInPool } from 'containers/MarketForm/__testUtils__/replaceAssetsInPool';
import { useSimulatePoolMutations } from 'hooks/useSimulatePoolMutations';
import Supply from '..';
import { fakeAsset, fakePool, fakeWethAsset } from '../__testUtils__/fakeData';
import TEST_IDS from '../testIds';

const fakeNativeTokenBalanceTokens = new BigNumber(10);

const mockSupply = vi.fn();

const makeWrapNativePool = (wrappedAsset: Asset = fakeWethAsset) =>
  replaceAssetsInPool(fakePool, [
    wrappedAsset,
    {
      ...fakeAsset,
      userWalletBalanceTokens: fakeNativeTokenBalanceTokens,
      disabledTokenActions: [],
      vToken: {
        ...fakeAsset.vToken,
        address: '0x1111111111111111111111111111111111111111',
        underlyingToken: eth,
      },
    },
  ]);

describe('SupplyForm - Feature flag enabled: wrapUnwrapNativeToken', () => {
  beforeEach(() => {
    mockSupply.mockClear();
    (useIsFeatureEnabled as Mock).mockImplementation(
      ({ name }: UseIsFeatureEnabledInput) => name === 'wrapUnwrapNativeToken',
    );
    const pool = makeWrapNativePool();
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));
    (useSupply as Mock).mockReturnValue({ mutateAsync: mockSupply });
  });

  it('does not display the token selector if the underlying token does not wrap the chain native token', async () => {
    const { queryByTestId } = renderComponent(<Supply asset={fakeAsset} pool={fakePool} />, {
      chainId: ChainId.SEPOLIA,
      accountAddress: fakeAccountAddress,
    });

    expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeNull();
  });

  it('supplies from the token passed as fromToken when a collateral selector is shown', async () => {
    const { getByText, queryByTestId } = renderComponent(
      <Supply
        asset={fakeWethAsset}
        pool={fakePool}
        fromToken={eth}
        collateralSelectorSlot={<span>Collateral selector</span>}
      />,
      {
        chainId: ChainId.SEPOLIA,
        accountAddress: fakeAccountAddress,
      },
    );

    expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeNull();
    await waitFor(() => expect(getByText(`10 ${eth.symbol}`)).toBeInTheDocument());
  });

  it('displays the token selector if the underlying token wraps the chain native token', async () => {
    const { queryByTestId } = renderComponent(<Supply asset={fakeWethAsset} pool={fakePool} />, {
      chainId: ChainId.SEPOLIA,
      accountAddress: fakeAccountAddress,
    });

    expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeVisible();
  });

  it('updates input value to wallet balance when clicking on MAX button if supply cap permits it', async () => {
    const customFakeAsset: Asset = {
      ...fakeWethAsset,
      supplyCapTokens: MAX_UINT256,
    };

    const pool = makeWrapNativePool(customFakeAsset);
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));

    const { container, getByTestId, queryByTestId, getByText } = renderComponent(
      <Supply asset={customFakeAsset} pool={fakePool} />,
      {
        chainId: ChainId.SEPOLIA,
        accountAddress: fakeAccountAddress,
      },
    );

    await waitFor(() => expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeVisible());

    selectToken({
      container,
      selectTokenTextFieldTestId: TEST_IDS.selectTokenTextField,
      token: eth,
    });

    // Click on MAX button
    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    // Check input value was updated correctly
    const selectTokenTextField = getByTestId(
      getTokenTextFieldTestId({
        parentTestId: TEST_IDS.selectTokenTextField,
      }),
    ) as HTMLInputElement;

    await waitFor(() =>
      expect(selectTokenTextField.value).toBe(fakeNativeTokenBalanceTokens.toFixed()),
    );

    // Check submit button is enabled
    const submitButton = document.querySelector('button[type="submit"]') as HTMLButtonElement;
    await waitFor(() =>
      expect(submitButton).toHaveTextContent(en.marketForm.submitButtonLabel.supply),
    );
    expect(submitButton).toBeEnabled();
  });

  it('keeps native tokens for the network fee when clicking on MAX button', async () => {
    (useGetGasPrice as Mock).mockReturnValue({
      data: { gasPriceMantissa: new BigNumber(1000000000) },
    });

    const customFakeAsset: Asset = { ...fakeWethAsset, supplyCapTokens: MAX_UINT256 };
    const pool = makeWrapNativePool(customFakeAsset);
    (useGetPool as Mock).mockImplementation(() => ({ isLoading: false, data: { pool } }));

    const { container, getByTestId, getByText } = renderComponent(
      <Supply asset={customFakeAsset} pool={fakePool} />,
      { chainId: ChainId.SEPOLIA, accountAddress: fakeAccountAddress },
    );

    selectToken({
      container,
      selectTokenTextFieldTestId: TEST_IDS.selectTokenTextField,
      token: eth,
    });

    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    const input = getByTestId(
      getTokenTextFieldTestId({ parentTestId: TEST_IDS.selectTokenTextField }),
    ) as HTMLInputElement;

    await waitFor(() => expect(input.value).toBe('9.999'));
  });

  it('disables the MAX button of the native token until the gas price is known', async () => {
    (useGetGasPrice as Mock).mockReturnValue({ data: undefined });

    const { container, getByText } = renderComponent(
      <Supply asset={fakeWethAsset} pool={fakePool} />,
      { chainId: ChainId.SEPOLIA, accountAddress: fakeAccountAddress },
    );

    const getMaxButton = () => getByText(en.marketForm.rightMaxButtonLabel).closest('button');
    expect(getMaxButton()).toBeEnabled();

    selectToken({
      container,
      selectTokenTextFieldTestId: TEST_IDS.selectTokenTextField,
      token: eth,
    });
    await waitFor(() => expect(getMaxButton()).toBeDisabled());
  });

  it('lets user wrap and supply', async () => {
    const amountTokensToSupply = new BigNumber('1');

    const { container, getByTestId, queryByTestId, getByText } = renderComponent(
      <Supply asset={fakeWethAsset} pool={fakePool} />,
      {
        chainId: ChainId.SEPOLIA,
        accountAddress: fakeAccountAddress,
      },
    );

    await waitFor(() => expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeVisible());

    selectToken({
      container,
      selectTokenTextFieldTestId: TEST_IDS.selectTokenTextField,
      token: eth,
    });

    const selectTokenTextField = getByTestId(
      getTokenTextFieldTestId({
        parentTestId: TEST_IDS.selectTokenTextField,
      }),
    ) as HTMLInputElement;

    // Enter valid amount in input
    fireEvent.change(selectTokenTextField, { target: { value: amountTokensToSupply.toString() } });

    // Check generated balance mutations are accurate
    const expectedBalanceMutations: AssetBalanceMutation[] = [
      {
        type: 'asset',
        action: 'supply',
        vTokenAddress: fakeAsset.vToken.address,
        amountTokens: amountTokensToSupply,
      },
    ];

    expect(useSimulatePoolMutations).toHaveBeenCalledWith({
      pool: fakePool,
      balanceMutations: expectedBalanceMutations,
    });

    // Click on submit button
    const submitButton = await waitFor(() => getByText(en.marketForm.submitButtonLabel.supply));
    expect(submitButton).toBeEnabled();
    fireEvent.click(submitButton);

    await waitFor(() => expect(mockSupply).toHaveBeenCalledTimes(1));
    expect(mockSupply.mock.calls[0]).toMatchInlineSnapshot(`
      [
        {
          "amountMantissa": "1000000000000000000",
          "poolComptrollerContractAddress": "0x94d1820b2d1c7c7452a163983dc888cec546b77d",
          "poolName": "Venus",
          "vToken": {
            "address": "0x6d6F697e34145Bb95c54E77482d97cc261Dc237E",
            "chainId": 97,
            "decimals": 8,
            "symbol": "vXVS",
            "underlyingToken": {
              "address": "0x700868CAbb60e90d77B6588ce072d9859ec8E281",
              "chainId": 97,
              "decimals": 18,
              "iconSrc": "fake-weth-asset",
              "symbol": "WETH",
              "tokenWrapped": {
                "address": "0x98f7A83361F7Ac8765CcEBAB1425da6b341958a7",
                "chainId": 97,
                "decimals": 18,
                "iconSrc": "fake-eth-asset",
                "isNative": true,
                "symbol": "ETH",
              },
            },
          },
          "wrap": true,
        },
      ]
    `);
  });
});
