import { TextButton } from '@venusprotocol/ui';
import type BigNumber from 'bignumber.js';

import { Spinner } from '@venusprotocol/ui';
import { Icon } from 'components/Icon';
import { LabeledInlineContent } from 'components/LabeledInlineContent';
import { handleError } from 'libs/errors';
import { useTranslation } from 'libs/translations';
import { useAccountChainId, useChainId, useSwitchChain } from 'libs/wallet';
import type { Token } from 'types';
import { formatTokensToReadableValue } from 'utilities';

export interface SpendingLimitProps {
  token: Token;
  onRevoke: () => Promise<unknown>;
  isRevokeLoading: boolean;
  walletBalanceTokens?: BigNumber;
  walletSpendingLimitTokens?: BigNumber;
  className?: string;
}

export const SpendingLimit: React.FC<SpendingLimitProps> = ({
  walletSpendingLimitTokens,
  walletBalanceTokens,
  isRevokeLoading,
  token,
  onRevoke,
  ...otherContainerProps
}) => {
  const { t } = useTranslation();

  const { chainId } = useChainId();
  const { chainId: accountChainId } = useAccountChainId();
  const { switchChain } = useSwitchChain();

  const handleRevoke = async () => {
    if (accountChainId !== chainId) {
      switchChain({ chainId });
      return;
    }

    try {
      await onRevoke();
    } catch (error) {
      handleError({ error });
    }
  };

  const readableWalletSpendingLimit = formatTokensToReadableValue({
    value: walletSpendingLimitTokens,
    token,
  });

  // Only display component if spending limit is smaller than user balance
  const shouldDisplayWalletSpendingLimit =
    !token.isNative &&
    walletSpendingLimitTokens &&
    walletSpendingLimitTokens.isGreaterThan(0) &&
    walletBalanceTokens &&
    walletSpendingLimitTokens.isLessThan(walletBalanceTokens);

  if (!shouldDisplayWalletSpendingLimit) {
    return null;
  }

  return (
    <LabeledInlineContent
      label={t('spendingLimit.label')}
      tooltip={t('spendingLimit.labelTooltip')}
      {...otherContainerProps}
    >
      {isRevokeLoading ? (
        <Spinner className="ml-2" variant="small" />
      ) : (
        <>
          <div>{readableWalletSpendingLimit}</div>

          <TextButton onClick={handleRevoke} className="text-danger ml-2 h-auto p-0">
            <Icon
              name="bin"
              className="text-danger h-5 w-5 transition-opacity hover:opacity-50 active:opacity-50"
            />
          </TextButton>
        </>
      )}
    </LabeledInlineContent>
  );
};
