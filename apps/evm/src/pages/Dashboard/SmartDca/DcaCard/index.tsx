import { Card, Cell, TokenIcon } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { routes } from 'constants/routing';
import { HidableUserBalance } from 'containers/HidableUserBalance';
import { Link } from 'containers/Link';
import { PeriodChip } from 'containers/SmartDca/PeriodChip';
import { useAnalytics } from 'libs/analytics';
import { useTranslation } from 'libs/translations';
import {
  type SmartDcaAssetGroup,
  formatSmartDcaCents,
  formatSmartDcaDate,
  formatSmartDcaTokens,
  getSmartDcaNextBuyState,
  getSmartDcaSignClassName,
} from 'utilities';

export interface DcaCardProps {
  group: SmartDcaAssetGroup;
  isPaused: boolean;
}

export const DcaCard: React.FC<DcaCardProps> = ({ group, isPaused }) => {
  const { t, language } = useTranslation();
  const { captureAnalyticEvent } = useAnalytics();
  const state = getSmartDcaNextBuyState({
    isPaused,
    isCompleted: group.isCompleted,
    isBuying: group.isBuying,
  });

  const nextBuyCell = {
    scheduled: {
      label: t('smartDca.dashboard.nextBuy'),
      value: group.nextBuyDate
        ? formatSmartDcaDate(group.nextBuyDate, 'shortDate', language.bcp47Tag)
        : PLACEHOLDER_KEY,
      sub: (
        <HidableUserBalance>
          {t('smartDca.approximately', {
            value: formatSmartDcaCents({ value: group.nextBuyCents, shorten: true }),
          })}
        </HidableUserBalance>
      ),
    },
    buying: {
      label: t('smartDca.dashboard.nextBuy'),
      value: t('smartDca.dashboard.inProgress'),
      sub: (
        <HidableUserBalance>
          {t('smartDca.approximately', {
            value: formatSmartDcaCents({ value: group.nextBuyCents, shorten: true }),
          })}
        </HidableUserBalance>
      ),
    },
    completed: {
      label: t('smartDca.dashboard.lastBuy'),
      value: group.lastBuyDate
        ? formatSmartDcaDate(group.lastBuyDate, 'fullDate', language.bcp47Tag)
        : PLACEHOLDER_KEY,
      sub: undefined,
    },
    paused: {
      label: t('smartDca.dashboard.nextBuy'),
      value: t('smartDca.period.paused'),
      sub: t('smartDca.nextBuy.noBuysWhilePaused'),
    },
  }[state];

  const statuses = {
    scheduled: undefined,
    buying: <PeriodChip hasSpinner>{t('smartDca.nextBuy.buying')}</PeriodChip>,
    completed: <PeriodChip variant="success">{t('smartDca.nextBuy.completed')}</PeriodChip>,
    paused: <PeriodChip variant="neutral">{t('smartDca.period.paused')}</PeriodChip>,
  };

  return (
    <Card
      asChild
      className="flex h-full w-full flex-col gap-3 bg-card p-6 duration-200 hover:border-brand"
    >
      <Link
        noStyle
        to={`${routes.smartDca.path}?asset=${group.assetToken.address.toLowerCase()}`}
        onClick={() =>
          captureAnalyticEvent('dca_navigation', {
            variant: 'dashboard_dca_card',
            assetSymbol: group.assetToken.symbol,
          })
        }
      >
        <div className="flex items-start justify-between gap-2">
          <Cell
            label={t('smartDca.columns.holding')}
            value={
              <span className="inline-flex items-center gap-2">
                <TokenIcon token={group.assetToken} className="size-5" />
                <HidableUserBalance>
                  {formatSmartDcaTokens({
                    value: group.holdingTokens,
                    token: group.assetToken,
                    shorten: true,
                  })}
                </HidableUserBalance>
              </span>
            }
          />
          {statuses[state]}
        </div>

        <div className="grid grid-cols-2 gap-x-2 gap-y-3">
          <Cell
            label={t('smartDca.columns.waiting')}
            value={
              <HidableUserBalance>
                {formatSmartDcaCents({ value: group.waitingCents, shorten: true })}
              </HidableUserBalance>
            }
          />
          <Cell
            className="items-end text-right"
            label={t('smartDca.columns.earned')}
            value={
              <HidableUserBalance>
                <span className={getSmartDcaSignClassName(group.earnedCents)}>
                  {formatSmartDcaCents({ value: group.earnedCents, sign: true, shorten: true })}
                </span>
              </HidableUserBalance>
            }
          />
          <Cell
            label={t('smartDca.columns.avgCost')}
            value={
              group.avgCostCents
                ? formatSmartDcaCents({ value: group.avgCostCents, shorten: true })
                : PLACEHOLDER_KEY
            }
          />
          <Cell
            className="items-end text-right"
            label={nextBuyCell.label}
            value={
              <span className="flex flex-col items-end gap-0.5">
                {nextBuyCell.value}
                {!!nextBuyCell.sub && (
                  <span className="text-sm font-normal text-secondary">{nextBuyCell.sub}</span>
                )}
              </span>
            }
          />
        </div>
      </Link>
    </Card>
  );
};
