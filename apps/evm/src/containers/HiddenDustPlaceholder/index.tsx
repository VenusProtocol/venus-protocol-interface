import { NoResults } from 'components';
import { useTranslation } from 'libs/translations';

export const HiddenDustPlaceholder: React.FC = () => {
  const { t } = useTranslation();

  return (
    <NoResults
      title={t('account.marketBreakdown.hideDust.allHidden.title')}
      description={t('account.marketBreakdown.hideDust.allHidden.description')}
    />
  );
};
