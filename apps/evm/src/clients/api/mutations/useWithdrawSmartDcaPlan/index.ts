import { maxUint256 } from 'viem';

import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { type DcaReceiveTx, useAnalytics } from 'libs/analytics';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';

export type WithdrawSmartDcaPlanInput = {
  planId: string;
  destination: 'wallet' | 'core';
  analyticProps?: DcaReceiveTx & { tokenAmountTokens: number };
};

type Options = UseSendTransactionOptions<WithdrawSmartDcaPlanInput>;

export const useWithdrawSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { captureAnalyticEvent } = useAnalytics();

  return useSendTransaction({
    fn: ({ planId, destination }: WithdrawSmartDcaPlanInput) => {
      if (!accountAddress || !smartDcaAddress) {
        throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
      }

      return {
        abi: smartDcaAbi,
        address: smartDcaAddress,
        functionName: 'withdrawBought' as const,
        args: [BigInt(planId), maxUint256, destination === 'core', accountAddress] as const,
      };
    },
    onSigned: ({ input }) => {
      if (input.analyticProps) {
        const { tokenAmountTokens: _tokenAmountTokens, ...signedProps } = input.analyticProps;
        captureAnalyticEvent('dca_withdraw_signed', signedProps);
      }
    },
    onConfirmed: ({ input }) => {
      if (input.analyticProps) {
        captureAnalyticEvent('DCA tokens withdrawn', input.analyticProps);
      }

      invalidateSmartDcaQueries();
    },
    options: { waitForConfirmation: true, ...options },
  });
};
