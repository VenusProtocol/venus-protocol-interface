import type BigNumber from 'bignumber.js';
import { parseEventLogs } from 'viem';

import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { type UseSendTransactionOptions, useSendTransaction } from 'hooks/useSendTransaction';
import { type DcaCreateTx, useAnalytics } from 'libs/analytics';
import { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';
import { useAccountAddress, usePublicClient } from 'libs/wallet';

import { invalidateSmartDcaQueries } from '../invalidateSmartDcaQueries';
import { throwSmartDcaRevert } from '../throwSmartDcaRevert';

export type CreateSmartDcaPlanInput = {
  pairId: number;
  amountMantissa: BigNumber;
  buys: number;
  analyticProps?: DcaCreateTx & { tokenAmountTokens: number };
};

type Options = UseSendTransactionOptions<CreateSmartDcaPlanInput>;

export const useCreateSmartDcaPlan = (options?: Partial<Options>) => {
  const { accountAddress } = useAccountAddress();
  const { publicClient } = usePublicClient();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { captureAnalyticEvent } = useAnalytics();

  const getCall = ({ pairId, amountMantissa, buys }: CreateSmartDcaPlanInput) => {
    if (!accountAddress || !smartDcaAddress) {
      throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
    }

    return {
      abi: smartDcaAbi,
      address: smartDcaAddress,
      functionName: 'createPlan' as const,
      args: [pairId, BigInt(amountMantissa.toFixed()), buys, accountAddress] as const,
    };
  };

  return useSendTransaction({
    fn: getCall,
    onSigned: ({ input }) => {
      if (input.analyticProps) {
        const { tokenAmountTokens: _tokenAmountTokens, ...signedProps } = input.analyticProps;
        captureAnalyticEvent('dca_create_signed', signedProps);
      }
    },
    onConfirmed: async ({ input, transactionReceipt }) => {
      if (input.analyticProps) {
        const receipts =
          'transactionStatus' in transactionReceipt
            ? transactionReceipt.receipts
            : [transactionReceipt];
        const [createdLog] = parseEventLogs({
          abi: smartDcaAbi,
          eventName: 'PlanCreated',
          logs: receipts.flatMap(receipt => receipt.logs),
        });

        captureAnalyticEvent('DCA plan created', {
          ...input.analyticProps,
          planId: createdLog?.args.planId.toString(),
        });
      }

      await invalidateSmartDcaQueries();
    },
    onReverted: ({ input }) =>
      throwSmartDcaRevert({ publicClient, accountAddress, call: getCall(input) }),
    options: { waitForConfirmation: true, rejectUnconfirmed: true, ...options },
  });
};
