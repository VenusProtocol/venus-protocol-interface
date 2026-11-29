import { smartDcaPairsResponse } from '__mocks__/models/smartDca';
import type { SmartDcaConfig, SmartDcaPair, Token } from 'types';
import { convertRatioToPercentage } from 'utilities/convertRatioToPercentage';

import { formatToSmartDcaPair } from '../getSmartDca/formatToSmartDcaPair';

export interface GetSmartDcaPairsInput {
  tokens: Token[];
}

export interface GetSmartDcaPairsOutput {
  config: SmartDcaConfig;
  pairs: SmartDcaPair[];
}

export const getSmartDcaPairs = async ({
  tokens,
}: GetSmartDcaPairsInput): Promise<GetSmartDcaPairsOutput> => {
  // TODO: fetch from API
  const { config, result } = smartDcaPairsResponse;

  return {
    config: {
      isPaused: config.isPaused,
      feeRatePercentage: convertRatioToPercentage(config.feeRateRatio),
      maxSlippagePercentage: convertRatioToPercentage(config.maxSlippageRatio),
      minBuys: config.minBuys,
      maxBuys: config.maxBuys,
    },
    pairs: result
      .filter(apiPair => apiPair.isEnabled)
      .flatMap(apiPair => formatToSmartDcaPair({ apiPair, tokens }) ?? []),
  };
};
