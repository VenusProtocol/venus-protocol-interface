import { Page, Tabs } from 'components';
import { useTranslation } from 'libs/translations';
import { Collateral } from './Collateral';
import { Header } from './Header';
import { Liquidations } from './Liquidations';
import { Markets } from './Markets';
import { Overview } from './Overview';
import { Rates } from './Rates';
import { Risk } from './Risk';
import { Wallets } from './Wallets';

const Stats: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Page>
      <Header />
      <Tabs
        className="mt-6"
        headerClassName="sm:text-base overflow-x-auto scrollbar-hidden scroll-px-4 md:gap-x-5"
        scrollActiveTabIntoView
        variant="tertiary"
        navType="searchParam"
        tabs={[
          { id: 'overview', title: t('statsPage.tabs.overview'), content: <Overview /> },
          { id: 'markets', title: t('statsPage.tabs.markets'), content: <Markets /> },
          { id: 'wallets', title: t('statsPage.tabs.wallets'), content: <Wallets /> },
          {
            id: 'liquidations',
            title: t('statsPage.tabs.liquidations'),
            content: <Liquidations />,
          },
          { id: 'rates', title: t('statsPage.tabs.rates'), content: <Rates /> },
          { id: 'risk', title: t('statsPage.tabs.risk'), content: <Risk /> },
          { id: 'collateral', title: t('statsPage.tabs.collateral'), content: <Collateral /> },
        ]}
      />
    </Page>
  );
};

export default Stats;
