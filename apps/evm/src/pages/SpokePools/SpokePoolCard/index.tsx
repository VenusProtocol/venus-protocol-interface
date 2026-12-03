import { useState } from 'react';

import {
  HealthFactorPill,
  Icon,
  InfoIcon,
  SpokeCollateralGroup,
  SpokeWhitelistMarker,
  Table,
  type TableProps,
  TableRowControl,
  cn,
} from 'components';
import { routes } from 'constants/routing';
import { SpokeFormModal } from 'containers/SpokeFormModal';
import { SpokePoolInfoModal } from 'containers/SpokePoolInfoModal';
import { useBreakpointUp } from 'hooks/responsive';
import { useTranslation } from 'libs/translations';
import type { SpokeAsset, SpokePool } from 'types';

import { SPOKE_POOL_COLUMN_WIDTHS } from '../constants';
import { useColumns } from './useColumns';

export interface SpokePoolCardProps
  extends Omit<TableProps<SpokeAsset>, 'columns' | 'rowKeyExtractor' | 'data'> {
  spokePool: SpokePool;
  loanAssets: SpokeAsset[];
  collaterals: SpokeAsset[];
  kinkPercentages: Record<string, number>;
}

export const SpokePoolCard: React.FC<SpokePoolCardProps> = ({
  spokePool,
  loanAssets,
  collaterals,
  kinkPercentages,
  ...otherProps
}) => {
  const { t, Trans } = useTranslation();
  const isXlOrUp = useBreakpointUp('xl');
  const [selectedCollateral, setSelectedCollateral] = useState<SpokeAsset>();
  const columns = useColumns({ kinkPercentages });
  const hasUserPosition =
    !!spokePool.userSupplyBalanceCents?.isGreaterThan(0) ||
    !!spokePool.userBorrowBalanceCents?.isGreaterThan(0);
  const healthFactor = hasUserPosition ? spokePool.userHealthFactor : undefined;
  const [selectedAsset, setSelectedAsset] = useState<SpokeAsset>();
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);

  const getRowHref = (asset: SpokeAsset) =>
    routes.spokeMarket.path
      .replace(':spokePoolComptrollerAddress', spokePool.comptrollerAddress)
      .replace(':spokeVTokenAddress', asset.vToken.address);

  const renderRowControl = (asset: SpokeAsset) => {
    const handleClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      setSelectedAsset(asset);
    };

    return <TableRowControl className="-ml-6" onClick={handleClick} />;
  };

  return (
    <>
      <Table
        data={loanAssets}
        columns={columns}
        rowKeyExtractor={asset => asset.vToken.address}
        controls
        cardControls={false}
        tableLayout={isXlOrUp ? 'fixed' : 'auto'}
        columnWidths={isXlOrUp ? SPOKE_POOL_COLUMN_WIDTHS : undefined}
        breakpoint="lg"
        size="compact"
        hideCardDelimiter
        getRowHref={getRowHref}
        renderRowControl={renderRowControl}
        header={
          <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 lg:grid-cols-[1fr_auto_auto]">
            <div className="col-span-2 flex flex-wrap items-center gap-x-2 gap-y-1 lg:col-span-1 lg:col-start-1 lg:row-start-1">
              <p className="text-p2s">{spokePool.name}</p>

              {spokePool.infoTags.length > 0 && (
                <button
                  type="button"
                  aria-label={t('spokePoolInfo.button', { poolName: spokePool.name })}
                  onClick={() => setIsInfoModalOpen(true)}
                  className="inline-flex size-8 items-center justify-center rounded-full text-secondary hover:text-brand"
                >
                  <Icon name="info" className="size-4 text-inherit" />
                </button>
              )}

              {spokePool.hasWhitelist && (
                <SpokeWhitelistMarker
                  level="pool"
                  comptrollerAddress={spokePool.comptrollerAddress}
                  isUserWhitelisted={spokePool.isUserWhitelisted}
                />
              )}
            </div>

            <p className="col-span-2 text-b1r text-secondary lg:col-span-1 lg:col-start-1 lg:row-start-2">
              {spokePool.description}
            </p>

            {healthFactor !== undefined && (
              <>
                <p className="text-b1r text-secondary max-lg:mt-3 lg:col-start-2 lg:row-start-1">
                  {t('accountHealth.healthFactor.label')}
                </p>

                <div className="flex justify-self-end max-lg:mt-3 lg:col-start-3 lg:row-start-1">
                  <HealthFactorPill factor={healthFactor} showLabel />
                </div>
              </>
            )}

            {collaterals.length > 0 && (
              <>
                <p
                  className={cn(
                    'text-b1r text-secondary lg:col-start-2 lg:row-start-2',
                    healthFactor === undefined ? 'max-lg:mt-3' : 'max-lg:mt-2',
                  )}
                >
                  <Trans
                    i18nKey="spokePools.table.columns.collateral.title"
                    components={{
                      InfoIcon: (
                        <InfoIcon
                          tooltip={t('spokePools.table.columns.collateral.tooltip')}
                          className="align-sub ml-1"
                        />
                      ),
                    }}
                  />
                </p>

                <div
                  className={cn(
                    'flex justify-self-end lg:col-start-3 lg:row-start-2',
                    healthFactor === undefined ? 'max-lg:mt-3' : 'max-lg:mt-2',
                  )}
                >
                  <SpokeCollateralGroup
                    collaterals={collaterals}
                    onRowClick={setSelectedCollateral}
                  />
                </div>
              </>
            )}
          </div>
        }
        {...otherProps}
      />

      <SpokePoolInfoModal
        spokePool={spokePool}
        isOpen={isInfoModalOpen}
        handleClose={() => setIsInfoModalOpen(false)}
      />

      {selectedAsset && (
        <SpokeFormModal
          title={t('spokeForm.borrowModalTitle', {
            tokenSymbol: selectedAsset.vToken.underlyingToken.symbol,
            poolName: spokePool.name,
          })}
          spokePool={spokePool}
          asset={selectedAsset}
          initialLoanTabId={
            selectedAsset.disabledTokenActions.includes('borrow') ? 'repay' : 'borrow'
          }
          handleClose={() => setSelectedAsset(undefined)}
        />
      )}

      {selectedCollateral && (
        <SpokeFormModal
          title={t('spokeForm.collateralModalTitle', { poolName: spokePool.name })}
          spokePool={spokePool}
          asset={loanAssets[0]}
          collateralOnly
          initialActiveTabId="collateral"
          preselectedCollateral={selectedCollateral}
          handleClose={() => setSelectedCollateral(undefined)}
        />
      )}
    </>
  );
};
