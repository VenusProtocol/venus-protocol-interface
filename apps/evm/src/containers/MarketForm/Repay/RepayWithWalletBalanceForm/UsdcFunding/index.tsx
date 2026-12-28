import type BigNumber from 'bignumber.js';
import type { Address } from 'viem';

import { useGetTokenBalances } from 'clients/api';
import { Link } from 'containers/Link';
import { useTranslation } from 'libs/translations';
import { useAccountChainId, useChainId } from 'libs/wallet';
import { ChainId, type Token } from 'types';
import { areTokensEqual } from 'utilities';

interface Props {
  accountAddress: Address;
  token: Token;
  walletBalanceTokens?: BigNumber;
  borrowBalanceTokens: BigNumber;
}

export const UsdcFunding = ({
  accountAddress,
  token,
  walletBalanceTokens,
  borrowBalanceTokens,
}: Props) => {
  const { t } = useTranslation();
  const { chainId } = useChainId();
  const { chainId: accountChainId } = useAccountChainId();

  const shouldCheckBalance =
    chainId === ChainId.ETHEREUM &&
    accountChainId === chainId &&
    token.chainId === chainId &&
    token.address.toLowerCase() === '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' &&
    borrowBalanceTokens.isGreaterThan(0) &&
    walletBalanceTokens?.isZero() === true;

  // Pool data can substitute zero for a missing balance. The wallet query
  // omits failed reads, so match the exact token in a completed result.
  const balanceQuery = useGetTokenBalances(
    { accountAddress, tokens: [token] },
    { enabled: shouldCheckBalance },
  );
  const verifiedBalance = balanceQuery.data?.tokenBalances.find(item =>
    item.token.chainId === chainId && areTokensEqual(item.token, token),
  );

  if (
    !shouldCheckBalance ||
    !balanceQuery.isSuccess ||
    balanceQuery.isFetching ||
    balanceQuery.isPaused ||
    balanceQuery.isPlaceholderData ||
    !verifiedBalance?.balanceMantissa.isZero()
  ) {
    return undefined;
  }

  return (
    <details className="space-y-2 text-sm">
      <summary className="cursor-pointer text-brand">{t('marketForm.repay.funding.title')}</summary>
      <p>{t('marketForm.repay.funding.notice')}</p>
      <Link
        className="block"
        href="https://www.bitpont.com/swap/ethereum/eth/usdc/#swap-workspace"
        rel="noopener noreferrer"
      >
        {t('marketForm.repay.funding.swap')}
      </Link>
      <Link
        className="block"
        href="https://www.bitpont.com/bridge/polygon/usdc/ethereum/usdc/#bridgeTicket"
        rel="noopener noreferrer"
      >
        {t('marketForm.repay.funding.bridge')}
      </Link>
    </details>
  );
};
