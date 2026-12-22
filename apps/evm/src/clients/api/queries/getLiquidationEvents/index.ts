import type { ChainId } from 'types';
import { type Address, type Hex, getAddress } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import { prefixHex } from '../prefixHex';

export interface GetLiquidationEventsInput {
  chainId: ChainId;
  page: number;
  limit: number;
  fromMs?: number;
}

export interface ApiLiquidationEvent {
  txHash: string;
  logIndex: number;
  blockNumber: string;
  blockTimestamp: string;
  debtMarketAddress: string;
  collateralMarketAddress: string;
  borrowerAddress: string;
  liquidatorAddress: string;
  repayAmountMantissa: string;
  seizeTokensMantissa: string;
  // Null when the debt price failed in the block
  repayAmountUsdCents: string | null;
  // Null when the collateral price failed in the block
  collateralSeizedUsdCents: string | null;
}

export interface GetLiquidationEventsResponse {
  chainId: string;
  page: number;
  limit: number;
  count: string;
  events: ApiLiquidationEvent[];
}

export interface LiquidationEvent
  extends Omit<
    ApiLiquidationEvent,
    | 'txHash'
    | 'debtMarketAddress'
    | 'collateralMarketAddress'
    | 'borrowerAddress'
    | 'liquidatorAddress'
  > {
  txHash: Hex;
  debtMarketAddress: Address;
  collateralMarketAddress: Address;
  borrowerAddress: Address;
  liquidatorAddress: Address;
}

export interface GetLiquidationEventsOutput {
  count: number;
  events: LiquidationEvent[];
}

export const getLiquidationEvents = async ({
  chainId,
  page,
  limit,
  fromMs,
}: GetLiquidationEventsInput): Promise<GetLiquidationEventsOutput> => {
  const payload = await fetchRiskDashboard<GetLiquidationEventsResponse>({
    endpoint: '/liquidations',
    chainId,
    params: { page, limit, fromMs },
  });

  return {
    count: Number(payload.count),
    events: payload.events.map(event => ({
      ...event,
      txHash: prefixHex(event.txHash),
      debtMarketAddress: getAddress(prefixHex(event.debtMarketAddress)),
      collateralMarketAddress: getAddress(prefixHex(event.collateralMarketAddress)),
      borrowerAddress: getAddress(prefixHex(event.borrowerAddress)),
      liquidatorAddress: getAddress(prefixHex(event.liquidatorAddress)),
    })),
  };
};
