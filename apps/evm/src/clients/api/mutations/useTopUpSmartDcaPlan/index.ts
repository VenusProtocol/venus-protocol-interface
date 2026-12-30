import type BigNumber from 'bignumber.js';

import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { type DcaTopUpTx, useAnalytics } from 'libs/analytics';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress, usePublicClient } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';
import { throwSmartDcaRevert } from '../throwSmartDcaRevert';

export type TopUpSmartDcaPlanInput = {
  planId: string;
  amountMantissa: BigNumber;
  analyticProps?: DcaTopUpTx & { tokenAmountTokens: number };
};

type Options = UseSendTransactionOptions<TopUpSmartDcaPlanInput>;

export const useTopUpSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { publicClient } = usePublicClient();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { captureAnalyticEvent } = useAnalytics();

  const getCall = ({ planId, amountMantissa }: TopUpSmartDcaPlanInput) => {
    if (!accountAddress || !smartDcaAddress) {
      throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
    }

    return {
      abi: smartDcaAbi,
      address: smartDcaAddress,
      functionName: 'topUpPlan' as const,
      args: [BigInt(planId), BigInt(amountMantissa.toFixed())] as const,
    };
  };

  return useSendTransaction({
    fn: getCall,
    onSigned: ({ input }) => {
      if (input.analyticProps) {
        const { tokenAmountTokens: _tokenAmountTokens, ...signedProps } = input.analyticProps;
        captureAnalyticEvent('dca_top_up_signed', signedProps);
      }
    },
    onConfirmed: async ({ input }) => {
      if (input.analyticProps) {
        captureAnalyticEvent('DCA plan topped up', input.analyticProps);
      }

      await invalidateSmartDcaQueries();
    },
    onReverted: ({ input }) =>
      throwSmartDcaRevert({ publicClient, accountAddress, call: getCall(input) }),
    options: { waitForConfirmation: true, rejectUnconfirmed: true, ...options },
  });
};
