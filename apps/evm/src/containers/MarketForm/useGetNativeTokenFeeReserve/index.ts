import BigNumber from 'bignumber.js';

import { useGetGasPrice } from 'clients/api';
import type { Token } from 'types';
import { convertMantissaToTokens } from 'utilities';

export const GAS_UNITS = 500000;
export const SWAP_GAS_UNITS = 2000000;
export const GAS_PRICE_MULTIPLIER = 2;

export interface UseGetNativeTokenFeeReserveInput {
  fromToken: Token;
  isUsingSwap: boolean;
}

export const useGetNativeTokenFeeReserve = ({
  fromToken,
  isUsingSwap,
}: UseGetNativeTokenFeeReserveInput) => {
  const { data: getGasPriceData } = useGetGasPrice({ enabled: !!fromToken.isNative });

  if (!fromToken.isNative) {
    return { feeReserveTokens: new BigNumber(0) };
  }

  const feeReserveTokens =
    getGasPriceData &&
    convertMantissaToTokens({
      value: getGasPriceData.gasPriceMantissa
        .multipliedBy(isUsingSwap ? SWAP_GAS_UNITS : GAS_UNITS)
        .multipliedBy(GAS_PRICE_MULTIPLIER),
      token: fromToken,
    });

  return { feeReserveTokens };
};
