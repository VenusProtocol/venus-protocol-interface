import { fireEvent, waitFor } from '@testing-library/dom';
import BigNumber from 'bignumber.js';
import noop from 'noop-ts';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { eth } from '__mocks__/models/tokens';
import { renderComponent } from 'testUtils/render';

import { useGetGasPrice, useGetPool, useRepay } from 'clients/api';
import { selectToken } from 'components/SelectTokenTextField/__testUtils__/testUtils';
import { getTokenTextFieldTestId } from 'components/SelectTokenTextField/testIdGetters';
import { type UseIsFeatureEnabledInput, useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useSimulatePoolMutations } from 'hooks/useSimulatePoolMutations';
import useTokenApproval from 'hooks/useTokenApproval';
import { en } from 'libs/translations';
import { type Asset, ChainId } from 'types';

import { checkSubmitButtonIsEnabled } from 'containers/MarketForm/__testUtils__/checkFns';
import { replaceAssetsInPool } from 'containers/MarketForm/__testUtils__/replaceAssetsInPool';
import useGetSwapInfo from 'hooks/useGetSwapInfo';
import RepayWithWalletBalanceForm from '..';
import { fakeAsset, fakePool, fakeWethAsset } from '../../__testUtils__/fakeData';
import TEST_IDS from '../testIds';

vi.mock('hooks/useGetSwapInfo');

const mockRepay = vi.fn();

const makeWrapNativePool = ({
  wrappedAsset = fakeWethAsset,
  nativeBalanceTokens = new BigNumber(10),
}: {
  wrappedAsset?: Asset;
  nativeBalanceTokens?: BigNumber;
} = {}) =>
  replaceAssetsInPool(fakePool, [
    wrappedAsset,
    {
      ...fakeAsset,
      userWalletBalanceTokens: nativeBalanceTokens,
      disabledTokenActions: [],
      vToken: {
        ...fakeAsset.vToken,
        address: '0x2222222222222222222222222222222222222222',
        underlyingToken: eth,
      },
    },
  ]);

describe('RepayWithWalletBalanceForm - Feature flag enabled: wrapUnwrapNativeToken', () => {
  beforeEach(() => {
    mockRepay.mockClear();
    (useRepay as Mock).mockImplementation(() => ({
      mutateAsync: mockRepay,
    }));

    (useIsFeatureEnabled as Mock).mockImplementation(
      ({ name }: UseIsFeatureEnabledInput) => name === 'wrapUnwrapNativeToken',
    );

    (useGetSwapInfo as Mock).mockImplementation(() => ({
      swap: undefined,
      error: undefined,
      isLoading: false,
    }));
    const pool = makeWrapNativePool();
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));
    (useSimulatePoolMutations as Mock).mockImplementation(({ pool }) => ({
      isLoading: false,
      data: { pool },
    }));
  });

  it('renders without crashing', () => {
    renderComponent(
      <RepayWithWalletBalanceForm asset={fakeAsset} pool={fakePool} onSubmitSuccess={noop} />,
      {
        chainId: ChainId.SEPOLIA,
      },
    );
  });

  it('does not display the token selector if the underlying token does not wrap the chain native token', async () => {
    const { queryByTestId } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeAsset} pool={fakePool} onSubmitSuccess={noop} />,
      {
        chainId: ChainId.SEPOLIA,
        accountAddress: fakeAccountAddress,
      },
    );

    expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeNull();
  });

  it('displays the token selector if the underlying token wraps the chain native token', async () => {
    const { queryByTestId } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeWethAsset} pool={fakePool} onSubmitSuccess={noop} />,
      {
        chainId: ChainId.SEPOLIA,
        accountAddress: fakeAccountAddress,
      },
    );

    expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeVisible();
  });

  it('enables repaying the full loan when clicking on MAX button if wallet balance is high enough', async () => {
    const customFakeWethAsset: Asset = {
      ...fakeWethAsset,
      userBorrowBalanceTokens: new BigNumber(100),
    };

    // Add 1 WETH to simulate wallet balance being higher than borrow balance
    const fakeUserWethWalletBalance = customFakeWethAsset.userBorrowBalanceTokens.plus(1);
    const fakeHigherNativeTokenBalance = fakeUserWethWalletBalance.plus(1);
    const pool = {
      ...makeWrapNativePool({
        wrappedAsset: {
          ...customFakeWethAsset,
          userWalletBalanceTokens: fakeUserWethWalletBalance,
        },
        nativeBalanceTokens: fakeHigherNativeTokenBalance,
      }),
    };
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));

    const { container, getByText, getByTestId, queryByTestId } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={customFakeWethAsset}
        pool={fakePool}
        onSubmitSuccess={noop}
      />,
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

    // Check input is empty
    const selectTokenTextField = getByTestId(
      getTokenTextFieldTestId({
        parentTestId: TEST_IDS.selectTokenTextField,
      }),
    ) as HTMLInputElement;
    expect(selectTokenTextField.value).toBe('');

    // Click on MAX button
    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    await waitFor(() =>
      expect(selectTokenTextField.value).toBe(
        customFakeWethAsset.userBorrowBalanceTokens.toFixed(),
      ),
    );

    // Check notice is displayed
    await waitFor(() => expect(getByText(en.marketForm.repay.fullRepaymentWarning)).toBeTruthy());

    await checkSubmitButtonIsEnabled({
      textContent: en.marketForm.submitButtonLabel.repay,
    });
  });

  it('updates input value to wallet balance when clicking on MAX button if user borrow balance is higher than wallet balance', async () => {
    const customFakeWethAsset: Asset = {
      ...fakeWethAsset,
      userBorrowBalanceTokens: new BigNumber(100),
    };

    // Remove 1 WETH to simulate wallet balance being lower than borrow balance
    const fakeUserWethWalletBalance = customFakeWethAsset.userBorrowBalanceTokens.minus(1);
    const fakeLowerNativeTokenBalance = fakeUserWethWalletBalance;
    const pool = makeWrapNativePool({
      wrappedAsset: {
        ...customFakeWethAsset,
        userWalletBalanceTokens: fakeUserWethWalletBalance,
      },
      nativeBalanceTokens: fakeLowerNativeTokenBalance,
    });
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));

    const { container, getByText, getByTestId, queryByTestId } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={customFakeWethAsset}
        pool={fakePool}
        onSubmitSuccess={noop}
      />,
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

    // Check input is empty
    const selectTokenTextField = getByTestId(
      getTokenTextFieldTestId({
        parentTestId: TEST_IDS.selectTokenTextField,
      }),
    ) as HTMLInputElement;
    expect(selectTokenTextField.value).toBe('');

    // Click on MAX button
    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    await waitFor(() =>
      expect(selectTokenTextField.value).toBe(fakeUserWethWalletBalance.toFixed()),
    );

    await checkSubmitButtonIsEnabled({
      textContent: en.marketForm.submitButtonLabel.repay,
    });
  });

  it('updates input value to wallet balance when clicking on MAX button if user borrow balance is higher than wallet spending limit', async () => {
    const originalTokenApprovalOutput = useTokenApproval({
      token: fakeAsset.vToken.underlyingToken,
      spenderAddress: fakeAsset.vToken.address,
      accountAddress: fakeAccountAddress,
    });

    const fakeWalletSpendingLimitTokens = new BigNumber(10);
    const fakeRevokeWalletSpendingLimit = vi.fn();

    (useTokenApproval as Mock).mockImplementation(() => ({
      ...originalTokenApprovalOutput,
      revokeWalletSpendingLimit: fakeRevokeWalletSpendingLimit,
      walletSpendingLimitTokens: fakeWalletSpendingLimitTokens,
    }));

    const { container, getByText, getByTestId, queryByTestId } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeWethAsset} pool={fakePool} onSubmitSuccess={noop} />,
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

    // Check input is empty
    const selectTokenTextField = getByTestId(
      getTokenTextFieldTestId({
        parentTestId: TEST_IDS.selectTokenTextField,
      }),
    ) as HTMLInputElement;
    expect(selectTokenTextField.value).toBe('');

    // Click on MAX button
    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    await waitFor(() =>
      expect(selectTokenTextField.value).toBe(fakeWalletSpendingLimitTokens.toFixed()),
    );

    await checkSubmitButtonIsEnabled({
      textContent: en.marketForm.submitButtonLabel.repay,
    });
  });

  it.each([
    { borrowBalance: 100, expected: '9.999' },
    { borrowBalance: 10, expected: '9.999' },
    { borrowBalance: 5, expected: '5' },
  ])(
    'keeps native tokens for the network fee when clicking on MAX button with a debt of $borrowBalance',
    async ({ borrowBalance, expected }) => {
      (useGetGasPrice as Mock).mockReturnValue({
        data: { gasPriceMantissa: new BigNumber(1000000000) },
      });

      const customFakeWethAsset: Asset = {
        ...fakeWethAsset,
        userBorrowBalanceTokens: new BigNumber(borrowBalance),
      };
      const pool = makeWrapNativePool({ wrappedAsset: customFakeWethAsset });
      (useGetPool as Mock).mockImplementation(() => ({ isLoading: false, data: { pool } }));

      const { container, getByText, getByTestId } = renderComponent(
        <RepayWithWalletBalanceForm
          asset={customFakeWethAsset}
          pool={fakePool}
          onSubmitSuccess={noop}
        />,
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

      await waitFor(() => expect(input.value).toBe(expected));
    },
  );

  it('lets user wrap and repay, then calls onClose callback on success', async () => {
    const amountTokensToRepay = new BigNumber('1');

    const onCloseMock = vi.fn();
    const { container, getByTestId, queryByTestId, getByText } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={fakeWethAsset}
        pool={fakePool}
        onSubmitSuccess={onCloseMock}
      />,
      {
        chainId: ChainId.SEPOLIA,
        accountAddress: fakeAccountAddress,
      },
    );

    expect(queryByTestId(TEST_IDS.selectTokenTextField)).toBeVisible();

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
    fireEvent.change(selectTokenTextField, { target: { value: amountTokensToRepay.toString() } });

    // Click on submit button
    const submitButton = await waitFor(() => getByText(en.marketForm.submitButtonLabel.repay));
    expect(submitButton).toBeEnabled();
    fireEvent.click(submitButton);

    await waitFor(() => expect(submitButton).toBeEnabled());
    await waitFor(() => expect(mockRepay).toHaveBeenCalledTimes(1));
    expect(mockRepay.mock.calls[0]).toMatchSnapshot();

    await waitFor(() => expect(onCloseMock).toHaveBeenCalledTimes(1));
  });
});
