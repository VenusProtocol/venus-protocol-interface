import type BigNumber from 'bignumber.js';

import { useTranslation } from 'libs/translations';
import type { Token } from 'types';
import { formatSmartDcaTokens } from 'utilities';

export interface EstimatedBuyRowsProps {
  status: string;
  spendTokens?: BigNumber;
  boughtTokens?: BigNumber;
  stableToken: Token;
  assetToken: Token;
}

export const EstimatedBuyRows: React.FC<EstimatedBuyRowsProps> = ({
  status,
  spendTokens,
  boughtTokens,
  stableToken,
  assetToken,
}) => {
  const { t } = useTranslation();

  return (
    <>
      <span className="text-secondary">{status}</span>

      {!!spendTokens && (
        <span className="flex justify-between gap-3">
          {t('smartDca.bricks.estSpend')}
          <b className="font-semibold text-primary">
            {t('smartDca.approximately', {
              value: formatSmartDcaTokens({
                value: spendTokens,
                token: stableToken,
                isStable: true,
              }),
            })}
          </b>
        </span>
      )}

      {!!boughtTokens && (
        <span className="flex justify-between gap-3">
          {t('smartDca.bricks.estBought')}
          <b className="font-semibold text-brand">
            {t('smartDca.approximately', {
              value: formatSmartDcaTokens({ value: boughtTokens, token: assetToken }),
            })}
          </b>
        </span>
      )}
    </>
  );
};
