import {
  LIQUIDITY_HUB_TX_TYPES,
  SMART_DCA_TX_TYPES,
  TRADE_TX_TYPES,
} from 'constants/marketTxTypes';
import type { LiquidityHubTxType, MarketTxType, SmartDcaTxType, Token, TradeTxType } from 'types';
import type { ApiAccountHistoricalTransaction, VTokenAssetMapping, VhTokenMapping } from '../types';
import { convertToTxType } from './convertToTxType';
import { formatToLiquidityHubTransaction } from './formatToLiquidityHubTransaction';
import { formatToMarketTransaction } from './formatToMarketTransaction';
import { formatToSmartDcaTransaction } from './formatToSmartDcaTransaction';
import { formatToTradeTransaction } from './formatToTradeTransaction';

export const formatApiTransaction = ({
  vTokenAssetMapping,
  vhTokenMapping,
  tokens = [],
  apiTransaction,
}: {
  vTokenAssetMapping: VTokenAssetMapping;
  vhTokenMapping: VhTokenMapping;
  tokens?: Token[];
  apiTransaction: ApiAccountHistoricalTransaction;
}) => {
  const { txType: apiTxType } = apiTransaction;

  const txType = convertToTxType(apiTxType);

  if (!txType) {
    return undefined;
  }

  if (TRADE_TX_TYPES.some(t => t === txType)) {
    return formatToTradeTransaction({
      vTokenAssetMapping,
      apiTransaction,
      txType: txType as TradeTxType,
    });
  }

  if (SMART_DCA_TX_TYPES.some(t => t === txType)) {
    return formatToSmartDcaTransaction({
      tokens,
      apiTransaction,
      txType: txType as SmartDcaTxType,
    });
  }

  if (LIQUIDITY_HUB_TX_TYPES.some(t => t === txType)) {
    return formatToLiquidityHubTransaction({
      vhTokenMapping,
      apiTransaction,
      txType: txType as LiquidityHubTxType,
    });
  }

  return formatToMarketTransaction({
    vTokenAssetMapping,
    apiTransaction,
    txType: txType as MarketTxType,
  });
};
