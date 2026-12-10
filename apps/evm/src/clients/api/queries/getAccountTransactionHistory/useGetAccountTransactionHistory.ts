import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';
import { type Address, isAddress } from 'viem';

import FunctionKey from 'constants/functionKey';
import { useGetTokens } from 'libs/tokens';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetAccountTransactionHistoryInput,
  type GetAccountTransactionHistoryOutput,
  getAccountTransactionHistory,
} from '.';
import { useGetLiquidityHubs } from '../getLiquidityHubs/useGetLiquidityHubs';
import { useGetSpokePools } from '../getSpokePools/useGetSpokePools';
import { useGetPools } from '../useGetPools';

type TrimmedGetAccountTransactionHistoryInput = Omit<
  GetAccountTransactionHistoryInput,
  'chainId' | 'getPoolsData' | 'liquidityHubs' | 'pools' | 'spokePools' | 'tokens'
>;

type Options = QueryObserverOptions<
  GetAccountTransactionHistoryOutput,
  Error,
  GetAccountTransactionHistoryOutput,
  GetAccountTransactionHistoryOutput,
  [
    FunctionKey.GET_ACCOUNT_TRANSACTION_HISTORY,
    TrimmedGetAccountTransactionHistoryInput & {
      chainId: ChainId;
      poolAddresses: Address[];
      spokePoolAddresses: Address[];
      liquidityHubAddresses: Address[];
    },
  ]
>;

export const useGetAccountTransactionHistory = (
  params: TrimmedGetAccountTransactionHistoryInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();
  const tokens = useGetTokens({ chainId });
  const accountAddress = isAddress(params.accountAddress) ? params.accountAddress : undefined;
  const { data: getPoolsData, isLoading: arePoolsLoading } = useGetPools({
    accountAddress,
    includeIsolatedPools: true,
  });
  const { data: getSpokePoolsData, isLoading: areSpokePoolsLoading } = useGetSpokePools({
    accountAddress,
  });
  const pools = getPoolsData?.pools ?? [];
  const spokePools = getSpokePoolsData?.spokePools ?? [];

  const { data: getLiquidityHubsData, isLoading: areLiquidityHubsLoading } = useGetLiquidityHubs({
    accountAddress,
  });
  const liquidityHubs = getLiquidityHubsData?.liquidityHubs ?? [];

  // Sort addresses alphabetically to prevent unnecessary re-renders
  const sortedPoolComptrollerAddresses = [...pools].map(pool => pool.comptrollerAddress).sort();
  const sortedSpokePoolAddresses = spokePools.map(spokePool => spokePool.comptrollerAddress).sort();
  const sortedLiquidityHubAddresses = [...liquidityHubs]
    .map(liquidityHub => liquidityHub.vhToken.address)
    .sort();

  const extendedParams = {
    ...params,
    pools,
    spokePools,
    liquidityHubs,
    tokens,
    chainId,
  };

  return useQuery({
    queryKey: [
      FunctionKey.GET_ACCOUNT_TRANSACTION_HISTORY,
      {
        ...params,
        chainId,
        poolAddresses: sortedPoolComptrollerAddresses,
        spokePoolAddresses: sortedSpokePoolAddresses,
        liquidityHubAddresses: sortedLiquidityHubAddresses,
      },
    ],
    queryFn: () => getAccountTransactionHistory(extendedParams),
    ...options,
    enabled:
      (options?.enabled === undefined || options.enabled) &&
      !arePoolsLoading &&
      !areSpokePoolsLoading &&
      !areLiquidityHubsLoading,
  });
};
