import { useMutation } from '@tanstack/react-query';
import type BigNumber from 'bignumber.js';

import { waitForSmartDcaMockTransaction } from '../waitForSmartDcaMockTransaction';

export interface ApproveSmartDcaTokenInput {
  pairId: number;
  amountTokens: BigNumber;
}

export const useApproveSmartDcaToken = () =>
  useMutation({
    // TODO: send the contract transaction
    mutationFn: async (_input: ApproveSmartDcaTokenInput) => waitForSmartDcaMockTransaction(),
  });
