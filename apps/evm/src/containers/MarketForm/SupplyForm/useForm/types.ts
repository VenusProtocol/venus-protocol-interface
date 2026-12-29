import type { Token } from 'types';
import type { PoolBalanceMutationsErrorCode } from 'utilities';

export interface FormValues {
  fromToken: Token;
  amountTokens: string;
  acknowledgeHighPriceImpact: boolean;
}

export type FormErrorCode =
  | PoolBalanceMutationsErrorCode
  | 'EMPTY_TOKEN_AMOUNT'
  | 'MISSING_DATA'
  | 'HIGHER_THAN_WALLET_BALANCE'
  | 'HIGHER_THAN_WALLET_SPENDING_LIMIT'
  | 'HIGHER_THAN_AVAILABLE_AMOUNT'
  | 'SWAP_PRICE_IMPACT_TOO_HIGH';
