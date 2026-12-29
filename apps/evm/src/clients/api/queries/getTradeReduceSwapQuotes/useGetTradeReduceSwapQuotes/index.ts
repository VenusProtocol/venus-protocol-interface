import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import {
  type GetTradeReduceSwapQuotesInput,
  type GetTradeReduceSwapQuotesOutput,
  getTradeReduceSwapQuotes,
} from 'clients/api/queries/getTradeReduceSwapQuotes';
import FunctionKey from 'constants/functionKey';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useChainId } from 'libs/wallet';
import { isEqual } from 'lodash-es';
import type { ChainId, SwapQuoteError } from 'types';
import callOrThrow from 'utilities/callOrThrow';
import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';

type TrimmedGetTradeReduceSwapQuotesInput = Omit<
  GetTradeReduceSwapQuotesInput,
  'chainId' | 'leverageManagerContractAddress' | 'relativePositionManagerContractAddress'
>;

type QueryKey = [
  FunctionKey.GET_TRADE_REDUCE_SWAP_QUOTES,
  TrimmedGetTradeReduceSwapQuotesInput & {
    chainId: ChainId;
  },
];

type Options = QueryObserverOptions<
  GetTradeReduceSwapQuotesOutput,
  SwapQuoteError,
  GetTradeReduceSwapQuotesOutput,
  GetTradeReduceSwapQuotesOutput,
  QueryKey
>;

const refetchInterval = generatePseudoRandomRefetchInterval();

export const useGetTradeReduceSwapQuotes = (
  {
    isClosingPosition = false,
    ...input
  }: TrimmedGetTradeReduceSwapQuotesInput & { isClosingPosition?: boolean },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();
  const { address: relativePositionManagerContractAddress } = useGetContractAddress({
    name: 'RelativePositionManager',
  });

  const { address: leverageManagerContractAddress } = useGetContractAddress({
    name: 'LeverageManager',
  });

  const queryKey: QueryKey = [FunctionKey.GET_TRADE_REDUCE_SWAP_QUOTES, { ...input, chainId }];

  return useQuery({
    queryKey,
    queryFn: () =>
      callOrThrow(
        { relativePositionManagerContractAddress, leverageManagerContractAddress },
        params =>
          getTradeReduceSwapQuotes({
            chainId,
            ...params,
            ...input,
          }),
      ),
    placeholderData: (previousData, previousQuery) => {
      if (!previousQuery) {
        return undefined;
      }

      const {
        shortAmountToRepayTokens,
        longAmountToWithdrawTokens: _1,
        ...trimmedQueryParams
      } = queryKey[1];

      const {
        shortAmountToRepayTokens: previousShortAmountToRepayTokens,
        longAmountToWithdrawTokens: _2,
        ...trimmedPreviousQueryParams
      } = previousQuery.queryKey[1];

      // The amounts of a position being closed change as interests accrue. Otherwise, a different
      // short amount means the user edited it, so the previous quotes no longer apply
      const isSameOperation =
        isClosingPosition || isEqual(shortAmountToRepayTokens, previousShortAmountToRepayTokens);

      return isSameOperation && isEqual(trimmedQueryParams, trimmedPreviousQueryParams)
        ? previousData
        : undefined;
    },
    retry: false,
    refetchInterval,
    ...options,
  });
};
