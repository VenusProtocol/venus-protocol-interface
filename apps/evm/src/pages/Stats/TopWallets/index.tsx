import { useTranslation } from 'libs/translations';
import { TopWalletsCard } from './TopWalletsCard';

export const TopWallets: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-6">
      <TopWalletsCard kind="suppliers" title={t('statsPage.topWallets.topSuppliers')} />
      <TopWalletsCard kind="borrowers" title={t('statsPage.topWallets.topBorrowers')} />
    </div>
  );
};
