import BigNumber from 'bignumber.js';
import type { PublicClient } from 'viem';

export interface GetGasPriceInput {
  publicClient: PublicClient;
}

export interface GetGasPriceOutput {
  gasPriceMantissa: BigNumber;
}

export const getGasPrice = async ({
  publicClient,
}: GetGasPriceInput): Promise<GetGasPriceOutput> => {
  const gasPrice = await publicClient.getGasPrice();

  return {
    gasPriceMantissa: new BigNumber(gasPrice.toString()),
  };
};
