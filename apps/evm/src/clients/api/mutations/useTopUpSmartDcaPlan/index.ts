import type BigNumber from 'bignumber.js';

import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';

export type TopUpSmartDcaPlanInput = {
  planId: string;
  amountMantissa: BigNumber;
};

type Options = UseSendTransactionOptions<TopUpSmartDcaPlanInput>;

export const useTopUpSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });

  return useSendTransaction({
    fn: ({ planId, amountMantissa }: TopUpSmartDcaPlanInput) => {
      if (!accountAddress || !smartDcaAddress) {
        throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
      }

      return {
        abi: smartDcaAbi,
        address: smartDcaAddress,
        functionName: 'topUpPlan' as const,
        args: [BigInt(planId), BigInt(amountMantissa.toFixed())] as const,
      };
    },
    onConfirmed: invalidateSmartDcaQueries,
    options: { waitForConfirmation: true, ...options },
  });
};
