import { useTranslation } from 'libs/translations';

export const Header: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="pt-12">
      <h1 className="venus-page-title">{t('statsPage.title')}</h1>
      <p className="venus-page-subtitle">{t('statsPage.subtitle')}</p>
    </div>
  );
};
