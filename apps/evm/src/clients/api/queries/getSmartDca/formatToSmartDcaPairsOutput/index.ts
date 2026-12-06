import type { SmartDcaConfig, SmartDcaPair, Token } from 'types';
import { convertRatioToPercentage } from 'utilities/convertRatioToPercentage';

import { formatToSmartDcaPair } from '../formatToSmartDcaPair';
import type { GetSmartDcaPairsResponse } from '../types';

export interface FormatToSmartDcaPairsOutputInput {
  response: GetSmartDcaPairsResponse;
  tokens: Token[];
}

export interface SmartDcaPairsOutput {
  config: SmartDcaConfig;
  pairs: SmartDcaPair[];
  allPairs: SmartDcaPair[];
}

export const formatToSmartDcaPairsOutput = ({
  response: { config, result },
  tokens,
}: FormatToSmartDcaPairsOutputInput): SmartDcaPairsOutput => {
  const allPairs = result.flatMap(apiPair => formatToSmartDcaPair({ apiPair, tokens }) ?? []);

  return {
    config: {
      isPaused: config.isPaused,
      feeRatePercentage: convertRatioToPercentage(config.feeRateRatio),
      maxSlippagePercentage: convertRatioToPercentage(config.maxSlippageRatio),
      minBuys: config.minBuys,
      maxBuys: config.maxBuys,
    },
    pairs: allPairs.filter(pair => pair.isEnabled),
    allPairs,
  };
};
