import { chains } from '@venusprotocol/chains';
import { cn } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';

import { useGetTokens } from 'libs/tokens';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { useTranslation } from 'libs/translations';
import type { ChainId, ProposalAction } from 'types';
import { convertMantissaToTokens, generateExplorerUrl } from 'utilities';
import { decodeAction } from './decodeAction';
import getContractName from './getContractName';

export interface ReadableActionSignatureProps extends React.HTMLAttributes<HTMLDivElement> {
  action: ProposalAction;
  chainId: ChainId;
}

export const ReadableActionSignature: React.FC<ReadableActionSignatureProps> = ({
  className,
  action,
  chainId,
  ...otherProps
}) => {
  const { t, Trans } = useTranslation();
  const tokens = useGetTokens();
  const vTokens = useGetVTokens();

  const contractName = getContractName({
    target: action.target,
    vTokens,
    tokens,
    chainId,
  });

  const linkProps = {
    href: generateExplorerUrl({
      hash: action.target,
      urlType: 'address',
      chainId,
    }),
    target: '_blank',
    rel: 'noreferrer',
    className: 'text-success hover:text-success/50 transition-colors',
  };

  const { nativeToken } = chains[chainId];
  const nativeTokenAmount = convertMantissaToTokens({
    value: new BigNumber(action.value),
    token: nativeToken,
  });
  const readableNativeTokenAmount = `${nativeTokenAmount.toFormat()} ${nativeToken.symbol}`;

  const { isNativeTokenTransfer, functionCall, unverifiedCallData } = decodeAction(action);

  if (isNativeTokenTransfer) {
    return (
      <div className={cn('wrap-anywhere text-secondary', className)} {...otherProps}>
        <Trans
          i18nKey="readableActionSignature.nativeTokenTransfer"
          components={{
            Recipient: <a {...linkProps} />,
          }}
          values={{
            amount: readableNativeTokenAmount,
            recipient: contractName,
          }}
        />
      </div>
    );
  }

  return (
    <div className={cn('wrap-anywhere', className)} {...otherProps}>
      <a {...linkProps}>{contractName}</a>

      <span className="text-secondary">
        {functionCall && `.${functionCall}`}

        {nativeTokenAmount.isGreaterThan(0) &&
          ` ${t('readableActionSignature.nativeTokenAmount', {
            amount: readableNativeTokenAmount,
          })}`}

        {unverifiedCallData &&
          ` ${t('readableActionSignature.unverifiedCall', { callData: unverifiedCallData })}`}
      </span>
    </div>
  );
};
