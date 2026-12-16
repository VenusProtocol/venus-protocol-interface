import { useTranslation } from 'libs/translations';

export const PageHero: React.FC = () => {
  const { t } = useTranslation();

  return (
    <header>
      <h1 className="venus-page-title">{t('smartDca.page.title')}</h1>
      <p className="venus-page-subtitle max-w-190">{t('smartDca.page.subtitle')}</p>
    </header>
  );
};
