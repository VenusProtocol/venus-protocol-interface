import { CHAIN_SUNSET_DATE, CHAIN_SUNSET_NOTICE_END_DATE } from 'constants/sunsetChains';
import { ChainId } from 'types';

export const dashboardBanner = {
  id: 'chain-sunset-2026',
  chainIds: [ChainId.ARBITRUM_ONE, ChainId.BASE_MAINNET, ChainId.ZKSYNC_MAINNET],
  sunsetDate: CHAIN_SUNSET_DATE,
  endDate: CHAIN_SUNSET_NOTICE_END_DATE,
  href: 'https://x.com/VenusProtocol/status/2134946963070267722',
};
