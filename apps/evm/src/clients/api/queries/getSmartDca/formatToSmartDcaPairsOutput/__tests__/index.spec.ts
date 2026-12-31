import { tokens } from '@venusprotocol/chains';

import { smartDcaPairsResponse, smartDcaPlansResponse } from '__mocks__/models/smartDca';
import { ChainId } from 'types';

import { formatToSmartDcaPairsOutput } from '..';
import { formatToSmartDcaPlansOutput } from '../../formatToSmartDcaPlansOutput';

describe('formatToSmartDcaPairsOutput', () => {
  it('hides disabled pairs from new plans but keeps them for existing plans', () => {
    const disabledPairId = 7;
    const response = {
      ...smartDcaPairsResponse,
      result: smartDcaPairsResponse.result.map(apiPair =>
        apiPair.pairId === disabledPairId ? { ...apiPair, isEnabled: false } : apiPair,
      ),
    };

    const { pairs, allPairs } = formatToSmartDcaPairsOutput({
      response,
      tokens: tokens[ChainId.BSC_TESTNET],
    });

    expect(pairs.some(pair => pair.pairId === disabledPairId)).toBe(false);
    expect(allPairs.some(pair => pair.pairId === disabledPairId)).toBe(true);

    const { plans } = formatToSmartDcaPlansOutput({
      response: smartDcaPlansResponse,
      pairs: allPairs,
    });

    expect(plans?.some(plan => plan.pair.pairId === disabledPairId)).toBe(true);
  });
});
