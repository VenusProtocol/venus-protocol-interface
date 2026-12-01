import type BigNumber from 'bignumber.js';

import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';

export type CreateSmartDcaPlanInput = {
  pairId: number;
  amountMantissa: BigNumber;
  buys: number;
};

type Options = UseSendTransactionOptions<CreateSmartDcaPlanInput>;

export const useCreateSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });

  return useSendTransaction({
    fn: ({ pairId, amountMantissa, buys }: CreateSmartDcaPlanInput) => {
      if (!accountAddress || !smartDcaAddress) {
        throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
      }

      return {
        abi: smartDcaAbi,
        address: smartDcaAddress,
        functionName: 'createPlan' as const,
        args: [pairId, BigInt(amountMantissa.toFixed()), buys, accountAddress] as const,
      };
    },
    onConfirmed: invalidateSmartDcaQueries,
    options: { waitForConfirmation: true, ...options },
  });
};
