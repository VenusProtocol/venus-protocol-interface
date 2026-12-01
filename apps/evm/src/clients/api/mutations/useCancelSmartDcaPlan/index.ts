import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';

export type CancelSmartDcaPlanInput = {
  planId: string;
};

type Options = UseSendTransactionOptions<CancelSmartDcaPlanInput>;

export const useCancelSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });

  return useSendTransaction({
    fn: ({ planId }: CancelSmartDcaPlanInput) => {
      if (!accountAddress || !smartDcaAddress) {
        throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
      }

      return {
        abi: smartDcaAbi,
        address: smartDcaAddress,
        functionName: 'cancelPlan' as const,
        args: [BigInt(planId), false, accountAddress] as const,
      };
    },
    onConfirmed: invalidateSmartDcaQueries,
    options: { waitForConfirmation: true, ...options },
  });
};
