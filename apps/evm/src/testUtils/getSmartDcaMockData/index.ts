import { tokens } from '@venusprotocol/chains';

import { getSmartDcaPairs } from 'clients/api/queries/getSmartDcaPairs';
import { getSmartDcaPlans } from 'clients/api/queries/getSmartDcaPlans';
import { ChainId } from 'types';

export const getSmartDcaMockData = async () => {
  const pairsData = await getSmartDcaPairs({ tokens: tokens[ChainId.BSC_TESTNET] });
  const plansData = await getSmartDcaPlans({ pairs: pairsData.pairs });

  return { pairsData, plansData };
};
