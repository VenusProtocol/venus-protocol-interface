import { fireEvent, waitFor, within } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import { cloneDeep } from 'lodash-es';
import noop from 'noop-ts';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { xvs } from '__mocks__/models/tokens';
import { vXvs } from '__mocks__/models/vTokens';
import { renderComponent } from 'testUtils/render';

import { useGetPool, useRepay } from 'clients/api';
import { getTokenTextFieldTestId } from 'components/SelectTokenTextField/testIdGetters';
import { type UseIsFeatureEnabledInput, useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useSimulatePoolMutations } from 'hooks/useSimulatePoolMutations';
import useTokenApproval from 'hooks/useTokenApproval';
import { en } from 'libs/translations';

import { chains } from '@venusprotocol/chains';
import {
  checkSubmitButtonIsDisabled,
  checkSubmitButtonIsEnabled,
} from 'containers/MarketForm/__testUtils__/checkFns';
import { replaceAssetsInPool } from 'containers/MarketForm/__testUtils__/replaceAssetsInPool';
import { ChainId } from 'types';
import RepayWithWalletBalanceForm, { PRESET_PERCENTAGES } from '..';
import { fakeAsset, fakePool } from '../../__testUtils__/fakeData';
import TEST_IDS from '../testIds';

vi.mock('hooks/useIsFeatureEnabled');
vi.mock('hooks/useTokenApproval');

const mockRepay = vi.fn();

describe('RepayWithWalletBalanceForm', () => {
  beforeEach(() => {
    mockRepay.mockClear();
    (useRepay as Mock).mockImplementation(() => ({
      mutateAsync: mockRepay,
    }));

    (useIsFeatureEnabled as Mock).mockImplementation(
      ({ name }: UseIsFeatureEnabledInput) => name === 'integratedSwap',
    );
    const pool = replaceAssetsInPool(fakePool, [fakeAsset]);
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
    );
  });

  it('prompts user to connect their wallet if they are not connected', async () => {
    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm onSubmitSuccess={noop} pool={fakePool} asset={fakeAsset} />,
    );

    // Check "Connect wallet" button is displayed
    expect(getByText(en.connectWallet.connectButton)).toBeInTheDocument();

    // Check input is disabled
    expect(
      getByTestId(
        getTokenTextFieldTestId({
          parentTestId: TEST_IDS.selectTokenTextField,
        }),
      ).closest('input'),
    ).toBeDisabled();
  });

  it('displays correct wallet amount', async () => {
    const { getByText } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeAsset} pool={fakePool} onSubmitSuccess={noop} />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    await waitFor(() => getByText('10M XVS'));
  });

  it('disables submit button if amount entered in input is higher than user repay balance', async () => {
    const customFakePool = cloneDeep(fakePool);
    const customFakeAsset = customFakePool.assets[0];
    customFakeAsset.userBorrowBalanceTokens = new BigNumber(1);
    customFakeAsset.userWalletBalanceTokens = new BigNumber(100);

    const pool = customFakePool;
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));

    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={customFakeAsset}
        pool={customFakePool}
        onSubmitSuccess={noop}
      />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(() =>
      getByTestId(
        getTokenTextFieldTestId({
          parentTestId: TEST_IDS.selectTokenTextField,
        }),
      ),
    );

    const incorrectValueTokens = customFakeAsset.userBorrowBalanceTokens.plus(1).toFixed();

    // Enter amount in input
    fireEvent.change(tokenTextInput, {
      target: { value: incorrectValueTokens },
    });

    // Check error is displayed
    await waitFor(() =>
      expect(getByText(en.marketForm.error.higherThanRepayBalance)).toBeInTheDocument(),
    );

    // Check submit button is disabled
    await checkSubmitButtonIsDisabled();
  });

  it('disables submit button if amount entered in input is higher than wallet balance', async () => {
    const customFakePool = cloneDeep(fakePool);
    const customFakeAsset = customFakePool.assets[0];
    customFakeAsset.userBorrowBalanceTokens = new BigNumber(100);
    customFakeAsset.userWalletBalanceTokens = new BigNumber(1);

    const pool = customFakePool;
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));

    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={customFakeAsset}
        pool={customFakePool}
        onSubmitSuccess={noop}
      />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(() =>
      getByTestId(
        getTokenTextFieldTestId({
          parentTestId: TEST_IDS.selectTokenTextField,
        }),
      ),
    );

    const incorrectValueTokens = customFakeAsset.userWalletBalanceTokens.plus(1).toFixed();

    // Enter amount in input
    fireEvent.change(tokenTextInput, {
      target: { value: incorrectValueTokens },
    });

    // Check error is displayed
    await waitFor(() =>
      expect(
        getByText(
          en.marketForm.error.higherThanWalletBalance.replace(
            '{{tokenSymbol}}',
            customFakeAsset.vToken.underlyingToken.symbol,
          ),
        ),
      ).toBeInTheDocument(),
    );

    // Check submit button is disabled
    await checkSubmitButtonIsDisabled();
  });

  it('disables submit button and displays error notice if token has been approved but amount entered is higher than wallet spending limit', async () => {
    const originalTokenApprovalOutput = useTokenApproval({
      token: fakeAsset.vToken.underlyingToken,
      spenderAddress: fakeAsset.vToken.address,
      accountAddress: fakeAccountAddress,
    });

    const fakeWalletSpendingLimitTokens = new BigNumber(10);

    (useTokenApproval as Mock).mockImplementation(() => ({
      ...originalTokenApprovalOutput,
      walletSpendingLimitTokens: fakeWalletSpendingLimitTokens,
    }));

    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm onSubmitSuccess={noop} pool={fakePool} asset={fakeAsset} />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(() =>
      getByTestId(
        getTokenTextFieldTestId({
          parentTestId: TEST_IDS.selectTokenTextField,
        }),
      ),
    );

    const incorrectValueTokens = fakeWalletSpendingLimitTokens
      // Add one token too much
      .plus(1)
      .toFixed();

    // Enter amount in input
    fireEvent.change(tokenTextInput, {
      target: { value: incorrectValueTokens },
    });

    // Check error is displayed
    await waitFor(() =>
      expect(getByText(en.marketForm.error.higherThanWalletSpendingLimit)).toBeInTheDocument(),
    );

    // Check submit button is disabled
    await checkSubmitButtonIsDisabled();
  });

  it.each([
    { label: 'equal to the debt', multiplier: 1, isBlocked: true },
    { label: 'below the interest margin', multiplier: 1.000005, isBlocked: true },
    { label: 'covering the interest margin', multiplier: 1.00001, isBlocked: false },
  ])('handles a full repay with a spending limit $label', async ({ multiplier, isBlocked }) => {
    const originalTokenApprovalOutput = useTokenApproval({
      token: fakeAsset.vToken.underlyingToken,
      spenderAddress: fakeAsset.vToken.address,
      accountAddress: fakeAccountAddress,
    });

    (useTokenApproval as Mock).mockImplementation(() => ({
      ...originalTokenApprovalOutput,
      walletSpendingLimitTokens: fakeAsset.userBorrowBalanceTokens.multipliedBy(multiplier),
    }));

    const { getByText, queryByText } = renderComponent(
      <RepayWithWalletBalanceForm onSubmitSuccess={noop} pool={fakePool} asset={fakeAsset} />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    fireEvent.click(await waitFor(() => getByText('100%')));

    if (isBlocked) {
      await waitFor(() =>
        expect(getByText(en.marketForm.error.higherThanWalletSpendingLimit)).toBeInTheDocument(),
      );
      await checkSubmitButtonIsDisabled();
      return;
    }

    await checkSubmitButtonIsEnabled({
      textContent: en.marketForm.submitButtonLabel.repay,
    });
    expect(queryByText(en.marketForm.error.higherThanWalletSpendingLimit)).not.toBeInTheDocument();
  });

  it('prompts user to switch chain if they are connected to the wrong one', async () => {
    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm onSubmitSuccess={noop} pool={fakePool} asset={fakeAsset} />,
      {
        accountAddress: fakeAccountAddress,
        accountChainId: ChainId.ARBITRUM_ONE,
        chainId: ChainId.BSC_TESTNET,
      },
    );

    const correctAmountTokens = 1;

    const tokenTextInput = await waitFor(() =>
      getByTestId(
        getTokenTextFieldTestId({
          parentTestId: TEST_IDS.selectTokenTextField,
        }),
      ),
    );
    fireEvent.change(tokenTextInput, { target: { value: correctAmountTokens } });

    // Check "Switch chain" button is displayed
    await waitFor(() =>
      expect(
        getByText(
          en.switchChain.switchButton.replace('{{chainName}}', chains[ChainId.BSC_TESTNET].name),
        ),
      ).toBeInTheDocument(),
    );
  });

  it('displays the wallet spending limit correctly and lets user revoke it', async () => {
    const originalTokenApprovalOutput = useTokenApproval({
      token: xvs,
      spenderAddress: vXvs.address,
      accountAddress: fakeAccountAddress,
    });

    const fakeWalletSpendingLimitTokens = new BigNumber(10);
    const fakeRevokeWalletSpendingLimit = vi.fn();

    (useTokenApproval as Mock).mockImplementation(() => ({
      ...originalTokenApprovalOutput,
      revokeWalletSpendingLimit: fakeRevokeWalletSpendingLimit,
      walletSpendingLimitTokens: fakeWalletSpendingLimitTokens,
    }));

    const { getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm onSubmitSuccess={noop} pool={fakePool} asset={fakeAsset} />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    // Check spending limit is correctly displayed
    await waitFor(() => getByTestId(TEST_IDS.spendingLimit));
    expect(getByTestId(TEST_IDS.spendingLimit).textContent).toMatchSnapshot();

    // Press on revoke button
    const revokeSpendingLimitButton = within(getByTestId(TEST_IDS.spendingLimit)).getByRole(
      'button',
    );

    fireEvent.click(revokeSpendingLimitButton);

    await waitFor(() => expect(fakeRevokeWalletSpendingLimit).toHaveBeenCalledTimes(1));
  });

  it('enables repaying the full loan when clicking on MAX button if wallet balance is high enough', async () => {
    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeAsset} pool={fakePool} onSubmitSuccess={noop} />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(
      () =>
        getByTestId(
          getTokenTextFieldTestId({
            parentTestId: TEST_IDS.selectTokenTextField,
          }),
        ) as HTMLInputElement,
    );

    // Check input is empty
    expect(tokenTextInput.value).toBe('');

    // Press on max button
    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    const expectedInputValue = fakeAsset.userBorrowBalanceTokens.toFixed();

    await waitFor(() => expect(tokenTextInput.value).toBe(expectedInputValue));

    // Check notice is displayed
    await waitFor(() => expect(getByText(en.marketForm.repay.fullRepaymentWarning)).toBeTruthy());

    // Check submit button is enabled
    await checkSubmitButtonIsEnabled({
      textContent: en.marketForm.submitButtonLabel.repay,
    });
  });

  it('updates input value to wallet balance when clicking on MAX button if user borrow balance is higher than wallet balance', async () => {
    const customFakePool = cloneDeep(fakePool);
    const customFakeAsset = customFakePool.assets[0];
    customFakeAsset.userBorrowBalanceTokens = new BigNumber(100);
    customFakeAsset.userWalletBalanceTokens = new BigNumber(10);

    const pool = customFakePool;
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));

    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={customFakeAsset}
        pool={customFakePool}
        onSubmitSuccess={noop}
      />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(
      () =>
        getByTestId(
          getTokenTextFieldTestId({
            parentTestId: TEST_IDS.selectTokenTextField,
          }),
        ) as HTMLInputElement,
    );

    // Check input is empty
    expect(tokenTextInput.value).toBe('');

    // Press on max button
    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    const expectedInputValue = customFakeAsset.userWalletBalanceTokens.toFixed();

    await waitFor(() => expect(tokenTextInput.value).toBe(expectedInputValue));

    // Check submit button is enabled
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

    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeAsset} pool={fakePool} onSubmitSuccess={noop} />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(
      () =>
        getByTestId(
          getTokenTextFieldTestId({
            parentTestId: TEST_IDS.selectTokenTextField,
          }),
        ) as HTMLInputElement,
    );

    // Check input is empty
    expect(tokenTextInput.value).toBe('');

    // Press on max button
    fireEvent.click(getByText(en.marketForm.rightMaxButtonLabel));

    const expectedInputValue = fakeWalletSpendingLimitTokens.toFixed();

    await waitFor(() => expect(tokenTextInput.value).toBe(expectedInputValue));

    // Check submit button is enabled
    await checkSubmitButtonIsEnabled({
      textContent: en.marketForm.submitButtonLabel.repay,
    });
  });

  it('updates input value to correct value when clicking on preset percentage buttons', async () => {
    const customFakePool = cloneDeep(fakePool);
    const customFakeAsset = customFakePool.assets[0];
    customFakeAsset.userBorrowBalanceTokens = new BigNumber(100);
    customFakeAsset.userWalletBalanceTokens = new BigNumber(100);

    const pool = customFakePool;
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool,
      },
    }));

    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={customFakeAsset}
        pool={customFakePool}
        onSubmitSuccess={noop}
      />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(
      () =>
        getByTestId(
          getTokenTextFieldTestId({
            parentTestId: TEST_IDS.selectTokenTextField,
          }),
        ) as HTMLInputElement,
    );

    // Check input is empty
    expect(tokenTextInput.value).toBe('');

    for (let i = 0; i < PRESET_PERCENTAGES.length; i++) {
      // Clear input
      fireEvent.change(
        getByTestId(
          getTokenTextFieldTestId({
            parentTestId: TEST_IDS.selectTokenTextField,
          }),
        ),
        {
          target: { value: '' },
        },
      );

      const presetPercentage = PRESET_PERCENTAGES[i];

      // Press on preset percentage button
      fireEvent.click(getByText(`${presetPercentage}%`));

      const expectedInputValue = customFakeAsset.userBorrowBalanceTokens
        .multipliedBy(presetPercentage / 100)
        .dp(customFakeAsset.vToken.underlyingToken.decimals)
        .toFixed();

      await waitFor(() => expect(tokenTextInput.value).toBe(expectedInputValue));

      // Check submit button is enabled
      await checkSubmitButtonIsEnabled({
        textContent: en.marketForm.submitButtonLabel.repay,
      });
    }
  });

  it('lets user repay borrowed tokens then calls onClose callback on success', async () => {
    const onCloseMock = vi.fn();

    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm
        asset={fakeAsset}
        pool={fakePool}
        onSubmitSuccess={onCloseMock}
      />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    const tokenTextInput = await waitFor(
      () =>
        getByTestId(
          getTokenTextFieldTestId({
            parentTestId: TEST_IDS.selectTokenTextField,
          }),
        ) as HTMLInputElement,
    );

    const correctAmountTokens = 1;

    // Enter amount in input
    fireEvent.change(tokenTextInput, {
      target: { value: correctAmountTokens },
    });

    // Click on submit button
    await waitFor(() => getByText(en.marketForm.submitButtonLabel.repay));
    fireEvent.click(getByText(en.marketForm.submitButtonLabel.repay));

    await waitFor(() => expect(mockRepay).toHaveBeenCalledTimes(1));
    expect(mockRepay.mock.calls[0]).toMatchSnapshot();

    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  it('lets user repay full loan', async () => {
    const { getByText, getByTestId } = renderComponent(
      <RepayWithWalletBalanceForm asset={fakeAsset} pool={fakePool} onSubmitSuccess={noop} />,
      {
        accountAddress: fakeAccountAddress,
      },
    );

    await waitFor(
      () =>
        getByTestId(
          getTokenTextFieldTestId({
            parentTestId: TEST_IDS.selectTokenTextField,
          }),
        ) as HTMLInputElement,
    );

    // Click on 100% button
    fireEvent.click(getByText('100%'));

    // Check notice is displayed
    await waitFor(() => expect(getByText(en.marketForm.repay.fullRepaymentWarning)).toBeTruthy());

    // Click on submit button
    await waitFor(() => getByText(en.marketForm.submitButtonLabel.repay));
    fireEvent.click(getByText(en.marketForm.submitButtonLabel.repay));

    await waitFor(() => expect(mockRepay).toHaveBeenCalledTimes(1));
    expect(mockRepay.mock.calls[0]).toMatchSnapshot();
  });
});
