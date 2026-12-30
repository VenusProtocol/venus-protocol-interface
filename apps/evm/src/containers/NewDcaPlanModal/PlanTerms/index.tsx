import type BigNumber from 'bignumber.js';

import { useTranslation } from 'libs/translations';
import { formatPercentageToReadableValue } from 'utilities';

export interface PlanTermsProps {
  feeRatePercentage: BigNumber;
  maxSlippagePercentage: BigNumber;
}

export const PlanTerms: React.FC<PlanTermsProps> = ({
  feeRatePercentage,
  maxSlippagePercentage,
}) => {
  const { t } = useTranslation();

  const rows = [
    {
      label: t('smartDca.terms.executionFee'),
      value: formatPercentageToReadableValue(feeRatePercentage),
    },
    {
      label: t('smartDca.terms.maxSlippage'),
      value: formatPercentageToReadableValue(maxSlippagePercentage),
    },
    { label: t('smartDca.terms.topUpAndCancel'), value: t('smartDca.terms.betweenBuys') },
  ];

  return (
    <dl className="flex flex-col gap-2 border-t border-default pt-4 text-sm">
      {rows.map(row => (
        <div key={row.label} className="flex justify-between gap-3">
          <dt className="text-secondary">{row.label}</dt>
          <dd className="font-semibold">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
};
