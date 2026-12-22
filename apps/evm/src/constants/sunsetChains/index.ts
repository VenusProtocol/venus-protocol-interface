import { ChainId } from '@venusprotocol/chains';

export const SUNSET_CHAIN_IDS: ChainId[] = [
  ChainId.ARBITRUM_ONE,
  ChainId.ARBITRUM_SEPOLIA,
  ChainId.BASE_MAINNET,
  ChainId.BASE_SEPOLIA,
  ChainId.ZKSYNC_MAINNET,
  ChainId.ZKSYNC_SEPOLIA,
];

export const CHAIN_SUNSET_DATE = new Date(2027, 0, 18);
export const CHAIN_SUNSET_NOTICE_END_DATE = new Date('2027-01-18T10:00:00Z');
