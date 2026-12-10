import { VError } from 'libs/errors';
import type { TxType } from 'types';
import { restService } from 'utilities';
import { type Address, isAddress } from 'viem';
import { formatApiTransaction } from './formatApiTransaction';
import type {
  AccountTransactionHistoryApiResponse,
  GetAccountTransactionHistoryInput,
  GetAccountTransactionHistoryOutput,
  VTokenAssetMapping,
  VhTokenMapping,
} from './types';

export * from './types';

export const TX_TYPE_TO_API_FILTER: Record<TxType, number> = {
  supply: 0,
  borrow: 1,
  withdraw: 2,
  repay: 3,
  enterMarket: 4,
  exitMarket: 5,
  principalSupplied: 9,
  principalWithdrawn: 10,
  positionIncreased: 15,
  positionOpened: 16,
  positionReducedWithProfit: 18,
  positionReducedWithLoss: 19,
  positionClosedWithProfit: 20,
  positionClosedWithLoss: 21,
  profitConverted: 13,
  hubSupply: 39,
  hubWithdraw: 40,
  hubSupplyFromCollateral: 41,
  smartDcaCreate: 43,
  smartDcaTopUp: 44,
  smartDcaWithdraw: 45,
  smartDcaClaim: 46,
  smartDcaCancel: 47,
};

export const getAccountTransactionHistory = async ({
  chainId,
  accountAddress,
  contractAddress,
  smartDcaPairId,
  tokens = [],
  positionAccountAddress,
  pools,
  spokePools = [],
  liquidityHubs,
  types,
  poolType,
  page,
}: GetAccountTransactionHistoryInput): Promise<GetAccountTransactionHistoryOutput> => {
  const apiTypes = types.map(type => TX_TYPE_TO_API_FILTER[type]);

  const txsResponse = await restService<AccountTransactionHistoryApiResponse>({
    endpoint: `/account/${accountAddress}/transactions`,
    method: 'GET',
    params: {
      chainId,
      types: apiTypes,
      contractAddress: contractAddress && isAddress(contractAddress) ? contractAddress : undefined,
      positionAccountAddress,
      poolType,
      smartDcaPairId,
      page,
    },
  });

  if (txsResponse.data && 'error' in txsResponse.data) {
    throw new VError({
      type: 'unexpected',
      code: 'somethingWentWrong',
      data: { exception: txsResponse.data.error },
    });
  }

  if (!txsResponse.data) {
    throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
  }

  const vTokenAssetMapping = (pools || []).reduce<VTokenAssetMapping>((acc, pool) => {
    pool.assets.forEach(asset => {
      acc[asset.vToken.address.toLowerCase() as Address] = {
        ...asset,
        poolName: pool.name,
      };
    });

    return acc;
  }, {});

  spokePools.forEach(spokePool => {
    spokePool.assets.forEach(asset => {
      vTokenAssetMapping[asset.vToken.address.toLowerCase() as Address] = {
        ...asset,
        poolName: spokePool.name,
        isSpoke: true,
      };
    });
  });

  const vhTokenMapping = liquidityHubs.reduce<VhTokenMapping>((acc, liquidityHub) => {
    acc[liquidityHub.vhToken.address.toLowerCase() as Address] = liquidityHub.vhToken;

    return acc;
  }, {});

  const formattedResponse = txsResponse.data.results.reduce<
    GetAccountTransactionHistoryOutput['transactions']
  >((acc, apiTransaction) => {
    const formattedTransaction = formatApiTransaction({
      vTokenAssetMapping,
      vhTokenMapping,
      tokens,
      apiTransaction,
    });

    if (formattedTransaction) {
      acc.push(formattedTransaction);
    }

    return acc;
  }, []);

  return {
    count: Number(txsResponse.data.count),
    transactions: formattedResponse,
  };
};
