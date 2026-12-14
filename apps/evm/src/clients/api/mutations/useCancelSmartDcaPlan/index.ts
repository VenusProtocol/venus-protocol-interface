import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { type DcaCancelTx, useAnalytics } from 'libs/analytics';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress, usePublicClient } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';
import { throwSmartDcaRevert } from '../throwSmartDcaRevert';

export type CancelSmartDcaPlanInput = {
  planId: string;
  analyticProps?: DcaCancelTx;
};

type Options = UseSendTransactionOptions<CancelSmartDcaPlanInput>;

export const useCancelSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { publicClient } = usePublicClient();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { captureAnalyticEvent } = useAnalytics();

  const getCall = ({ planId }: CancelSmartDcaPlanInput) => {
    if (!accountAddress || !smartDcaAddress) {
      throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
    }

    return {
      abi: smartDcaAbi,
      address: smartDcaAddress,
      functionName: 'cancelPlan' as const,
      args: [BigInt(planId), false, accountAddress] as const,
    };
  };

  return useSendTransaction({
    fn: getCall,
    onSigned: ({ input }) => {
      if (input.analyticProps) {
        captureAnalyticEvent('dca_cancel_signed', input.analyticProps);
      }
    },
    onConfirmed: async ({ input }) => {
      if (input.analyticProps) {
        captureAnalyticEvent('DCA plan cancelled', input.analyticProps);
      }

      await invalidateSmartDcaQueries();
    },
    onReverted: ({ input }) =>
      throwSmartDcaRevert({ publicClient, accountAddress, call: getCall(input) }),
    options: { waitForConfirmation: true, rejectUnconfirmed: true, ...options },
  });
};
