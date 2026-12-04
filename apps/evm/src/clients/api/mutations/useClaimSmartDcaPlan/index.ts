import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';

export type ClaimSmartDcaPlanInput = {
  planId: string;
  destination: 'wallet' | 'core';
};

type Options = UseSendTransactionOptions<ClaimSmartDcaPlanInput>;

export const useClaimSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });

  return useSendTransaction({
    fn: ({ planId, destination }: ClaimSmartDcaPlanInput) => {
      if (!accountAddress || !smartDcaAddress) {
        throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
      }

      return {
        abi: smartDcaAbi,
        address: smartDcaAddress,
        functionName: 'claimPlan' as const,
        args: [BigInt(planId), destination === 'core', accountAddress] as const,
      };
    },
    onConfirmed: invalidateSmartDcaQueries,
    options: { waitForConfirmation: true, ...options },
  });
};
