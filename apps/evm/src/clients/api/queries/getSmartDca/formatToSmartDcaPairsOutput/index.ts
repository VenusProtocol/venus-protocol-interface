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
  const formattedPairs = result.flatMap(apiPair => {
    const pair = formatToSmartDcaPair({ apiPair, tokens });

    return pair ? [{ pair, isEnabled: apiPair.isEnabled }] : [];
  });

  return {
    config: {
      isPaused: config.isPaused,
      feeRatePercentage: convertRatioToPercentage(config.feeRateRatio),
      maxSlippagePercentage: convertRatioToPercentage(config.maxSlippageRatio),
      minBuys: config.minBuys,
      maxBuys: config.maxBuys,
    },
    pairs: formattedPairs.filter(({ isEnabled }) => isEnabled).map(({ pair }) => pair),
    allPairs: formattedPairs.map(({ pair }) => pair),
  };
};
