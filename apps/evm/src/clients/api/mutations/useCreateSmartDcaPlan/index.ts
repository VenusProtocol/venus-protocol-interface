import { useMutation, useQueryClient } from '@tanstack/react-query';
import type BigNumber from 'bignumber.js';

import FunctionKey from 'constants/functionKey';

import { waitForSmartDcaMockTransaction } from '../waitForSmartDcaMockTransaction';

export interface CreateSmartDcaPlanInput {
  pairId: number;
  amountTokens: BigNumber;
  months: number;
}

export const useCreateSmartDcaPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // TODO: send the contract transaction
    mutationFn: async (_input: CreateSmartDcaPlanInput) => waitForSmartDcaMockTransaction(),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PLANS] }),
        queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PLAN] }),
      ]),
  });
};
