import type BigNumber from 'bignumber.js';

import { Link } from 'containers/Link';
import { useTranslation } from 'libs/translations';
import { useAccountChainId, useChainId } from 'libs/wallet';
import { ChainId, type Token } from 'types';

interface Props {
  token: Token;
  walletBalanceTokens?: BigNumber;
  borrowBalanceTokens: BigNumber;
}

export const UsdcFunding = ({ token, walletBalanceTokens, borrowBalanceTokens }: Props) => {
  const { t } = useTranslation();
  const { chainId } = useChainId();
  const { chainId: accountChainId } = useAccountChainId();

  if (
    chainId !== ChainId.ETHEREUM ||
    accountChainId !== chainId ||
    token.chainId !== chainId ||
    token.address.toLowerCase() !== '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' ||
    !borrowBalanceTokens.isGreaterThan(0) ||
    !walletBalanceTokens?.isZero()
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
