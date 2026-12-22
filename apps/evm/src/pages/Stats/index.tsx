import { Page, Tabs } from 'components';
import { useTranslation } from 'libs/translations';
import { Header } from './Header';
import { Liquidations } from './Liquidations';
import { Markets } from './Markets';
import { Overview } from './Overview';

const Stats: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Page>
      <Header />
      <Tabs
        className="mt-6"
        headerClassName="overflow-x-auto scrollbar-hidden"
        variant="tertiary"
        navType="searchParam"
        tabs={[
          { id: 'overview', title: t('statsPage.tabs.overview'), content: <Overview /> },
          { id: 'markets', title: t('statsPage.tabs.markets'), content: <Markets /> },
          { id: 'wallets', title: t('statsPage.tabs.wallets'), content: null },
          {
            id: 'liquidations',
            title: t('statsPage.tabs.liquidations'),
            content: <Liquidations />,
          },
        ]}
      />
    </Page>
  );
};

export default Stats;
