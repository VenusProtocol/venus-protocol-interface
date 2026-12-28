import type BigNumber from 'bignumber.js';
import type { Address } from 'viem';

import { useGetBalanceOf, useGetPool } from 'clients/api';
import { NULL_ADDRESS } from 'constants/address';
import type { OptionalTokenBalance } from 'containers/TokenListWrapper';
import type { Token, TokenAction } from 'types';
import { areTokensEqual, convertMantissaToTokens, convertTokensToMantissa } from 'utilities';
import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';

const refetchInterval = generatePseudoRandomRefetchInterval();

export interface UseGetOperationFormTokenBalancesInput {
  poolComptrollerContractAddress: Address;
  underlyingToken: Token;
  isIntegratedSwapFeatureEnabled: boolean;
  canWrapNativeToken: boolean;
  action: TokenAction;
  accountAddress?: Address;
}

export interface UseGetOperationFormTokenBalancesOutput {
  tokenBalances: OptionalTokenBalance[];
  userWalletNativeTokenBalanceTokens?: BigNumber;
}

export const useGetOperationFormTokenBalances = ({
  poolComptrollerContractAddress,
  accountAddress,
  underlyingToken,
  isIntegratedSwapFeatureEnabled,
  action,
  canWrapNativeToken,
}: UseGetOperationFormTokenBalancesInput): UseGetOperationFormTokenBalancesOutput => {
  const { data: getPoolData } = useGetPool({
    poolComptrollerAddress: poolComptrollerContractAddress,
    accountAddress,
  });

  const assets = getPoolData?.pool.assets || [];

  const wrappedUnderlyingToken = underlyingToken.tokenWrapped;

  const isNativeTokenMissingFromPool =
    canWrapNativeToken &&
    !!getPoolData &&
    !!wrappedUnderlyingToken &&
    !assets.some(asset => areTokensEqual(asset.vToken.underlyingToken, wrappedUnderlyingToken));

  const { data: getNativeTokenBalanceData } = useGetBalanceOf(
    {
      accountAddress: accountAddress || NULL_ADDRESS,
      token: wrappedUnderlyingToken,
    },
    {
      enabled: isNativeTokenMissingFromPool && !!accountAddress,
      refetchInterval,
    },
  );

  let userWalletNativeTokenBalanceTokens: BigNumber | undefined;
  const tokenBalances: OptionalTokenBalance[] = [];

  assets.forEach(asset => {
    const isWrappedToken = !!asset.vToken.underlyingToken.tokenWrapped;
    const isWrappedUnderlyingToken =
      wrappedUnderlyingToken &&
      areTokensEqual(asset.vToken.underlyingToken, wrappedUnderlyingToken);

    const isUnderlyingToken = areTokensEqual(underlyingToken, asset.vToken.underlyingToken);

    const shouldIncludeTokenBalance =
      isIntegratedSwapFeatureEnabled ||
      (canWrapNativeToken && (isWrappedToken || isWrappedUnderlyingToken)) ||
      isUnderlyingToken;

    const isPaused = asset.disabledTokenActions.includes(action);

    const isRestricted = asset.isRestricted && !(isUnderlyingToken && action === 'repay');

    if (shouldIncludeTokenBalance && !isPaused && !isRestricted) {
      tokenBalances.push({
        token: asset.vToken.underlyingToken,
        balanceMantissa: convertTokensToMantissa({
          token: asset.vToken.underlyingToken,
          value: asset.userWalletBalanceTokens,
        }),
        isGated: asset.isGated,
      });
    }

    if (asset.vToken.underlyingToken.isNative) {
      userWalletNativeTokenBalanceTokens = asset.userWalletBalanceTokens;
    }
  });

  if (isNativeTokenMissingFromPool && wrappedUnderlyingToken) {
    const balanceMantissa = accountAddress ? getNativeTokenBalanceData?.balanceMantissa : undefined;

    tokenBalances.push({ token: wrappedUnderlyingToken, balanceMantissa });

    userWalletNativeTokenBalanceTokens =
      balanceMantissa &&
      convertMantissaToTokens({ value: balanceMantissa, token: wrappedUnderlyingToken });
  }

  return {
    tokenBalances,
    userWalletNativeTokenBalanceTokens,
  };
};
