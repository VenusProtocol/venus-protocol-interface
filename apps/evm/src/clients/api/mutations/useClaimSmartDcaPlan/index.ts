import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { type DcaReceiveTx, useAnalytics } from 'libs/analytics';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress, usePublicClient } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';
import { throwSmartDcaRevert } from '../throwSmartDcaRevert';

export type ClaimSmartDcaPlanInput = {
  planId: string;
  destination: 'wallet' | 'core';
  analyticProps?: DcaReceiveTx & { tokenAmountTokens: number };
};

type Options = UseSendTransactionOptions<ClaimSmartDcaPlanInput>;

export const useClaimSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { publicClient } = usePublicClient();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { captureAnalyticEvent } = useAnalytics();

  const getCall = ({ planId, destination }: ClaimSmartDcaPlanInput) => {
    if (!accountAddress || !smartDcaAddress) {
      throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
    }

    return {
      abi: smartDcaAbi,
      address: smartDcaAddress,
      functionName: 'claimPlan' as const,
      args: [BigInt(planId), destination === 'core', accountAddress] as const,
    };
  };

  return useSendTransaction({
    fn: getCall,
    onSigned: ({ input }) => {
      if (input.analyticProps) {
        const { tokenAmountTokens: _tokenAmountTokens, ...signedProps } = input.analyticProps;
        captureAnalyticEvent('dca_claim_signed', signedProps);
      }
    },
    onConfirmed: async ({ input }) => {
      if (input.analyticProps) {
        captureAnalyticEvent('DCA plan claimed', input.analyticProps);
      }

      if (input.destination === 'core') {
        queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_POOLS] });
      }

      await invalidateSmartDcaQueries();
    },
    onReverted: ({ input }) =>
      throwSmartDcaRevert({ publicClient, accountAddress, call: getCall(input) }),
    options: { waitForConfirmation: true, rejectUnconfirmed: true, ...options },
  });
};
