import type BigNumber from 'bignumber.js';

import { useTranslation } from 'libs/translations';
import { formatOrdinalDay, formatPercentageToReadableValue, formatSmartDcaDate } from 'utilities';

export interface HowItWorksProps {
  buyDate?: Date;
  maxStableApyPercentage?: BigNumber;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ buyDate, maxStableApyPercentage }) => {
  const { t, language } = useTranslation();

  const steps = [
    {
      title: t('smartDca.howItWorks.depositTitle'),
      description: t('smartDca.howItWorks.depositDescription'),
    },
    buyDate
      ? {
          title: t('smartDca.howItWorks.buyTitle', {
            day: formatOrdinalDay(buyDate, language.bcp47Tag),
          }),
          description: t('smartDca.howItWorks.buyDescription', {
            time: formatSmartDcaDate(buyDate, 'time', language.bcp47Tag),
          }),
        }
      : {
          title: t('smartDca.howItWorks.buyMonthlyTitle'),
          description: t('smartDca.howItWorks.buyMonthlyDescription'),
        },
    {
      title: t('smartDca.howItWorks.earnTitle'),
      description: t('smartDca.howItWorks.earnDescription', {
        apy: formatPercentageToReadableValue(maxStableApyPercentage),
      }),
    },
  ];

  return (
    <section aria-labelledby="smart-dca-how-heading" className="flex flex-col gap-4">
      <h2 id="smart-dca-how-heading" className="text-lg font-semibold">
        {t('smartDca.howItWorks.title')}
      </h2>

      <ol className="grid grid-cols-1 border-y border-default md:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="flex items-start gap-3 py-4 max-md:not-first:border-t max-md:not-first:border-default md:px-6 md:py-5 md:first:pl-0 md:last:pr-0 md:not-first:border-l md:not-first:border-default"
          >
            <span className="text-sm font-semibold text-brand tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-col gap-1 text-sm">
              <span className="font-semibold">{step.title}</span>
              <span className="text-secondary">{step.description}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};
