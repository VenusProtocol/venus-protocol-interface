import { tokens } from '@venusprotocol/chains';

import { smartDcaPairsResponse, smartDcaPlansResponse } from '__mocks__/models/smartDca';
import { formatToSmartDcaPairsOutput } from 'clients/api/queries/getSmartDca/formatToSmartDcaPairsOutput';
import { formatToSmartDcaPlansOutput } from 'clients/api/queries/getSmartDca/formatToSmartDcaPlansOutput';
import { ChainId } from 'types';

export const getSmartDcaMockData = async () => {
  const pairsData = formatToSmartDcaPairsOutput({
    response: smartDcaPairsResponse,
    tokens: tokens[ChainId.BSC_TESTNET],
  });
  const { summary, plans = [] } = formatToSmartDcaPlansOutput({
    response: smartDcaPlansResponse,
    pairs: pairsData.pairs,
  });

  return { pairsData, plansData: { summary, plans } };
};
