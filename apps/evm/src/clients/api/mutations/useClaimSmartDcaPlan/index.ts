import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { type DcaReceiveTx, useAnalytics } from 'libs/analytics';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';

export type ClaimSmartDcaPlanInput = {
  planId: string;
  destination: 'wallet' | 'core';
  analyticProps?: DcaReceiveTx & { tokenAmountTokens: number };
};

type Options = UseSendTransactionOptions<ClaimSmartDcaPlanInput>;

export const useClaimSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { captureAnalyticEvent } = useAnalytics();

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
    onSigned: ({ input }) => {
      if (input.analyticProps) {
        const { tokenAmountTokens: _tokenAmountTokens, ...signedProps } = input.analyticProps;
        captureAnalyticEvent('dca_claim_signed', signedProps);
      }
    },
    onConfirmed: ({ input }) => {
      if (input.analyticProps) {
        captureAnalyticEvent('DCA plan claimed', input.analyticProps);
      }

      invalidateSmartDcaQueries();
    },
    options: { waitForConfirmation: true, ...options },
  });
};
