import {
  Icon,
  InfoIcon,
  MultiSelect,
  NoResults,
  Pagination,
  TextField,
  type TextFieldProps,
  Toggle,
  cn,
  pointerLightClassNames,
} from 'components';
import { VaultCard } from 'containers/VaultCard';
import { VaultFormModal } from 'containers/VaultFormModal';
import { useBreakpointUp } from 'hooks/responsive';
import { useCardGridPagination } from 'hooks/useCardGridPagination';
import { useUserChainSettings } from 'hooks/useUserChainSettings';
import { useTranslation } from 'libs/translations';
import { type FC, type HTMLAttributes, useId, useState } from 'react';
import { type Vault, VaultStatus } from 'types';

import { useFilterOptions } from './hooks/useFilterOptions';
import { isVaultArchived } from './isVaultArchived';
import { userHasFunds } from './isVaultArchived/userHasFunds';

const multiSelectClassName = 'sm:flex-1/3 sm:min-w-45 xl:flex-none';

interface VaultListProps extends HTMLAttributes<HTMLDivElement> {
  vaults: Vault[];
  dataUpdatedAt: number;
  isUserDataUnavailable?: boolean;
}

export const VaultList: FC<VaultListProps> = ({
  vaults,
  dataUpdatedAt,
  isUserDataUnavailable = false,
  className,
  ...props
}) => {
  const { t } = useTranslation();
  const {
    categories: filterCategories,
    setCategories,
    categoryOptions,
    venues: filterVenues,
    setVenues,
    venueOptions,
    statuses: filterStatuses,
    setStatuses,
    statusOptions,
    reset: resetFilters,
  } = useFilterOptions();

  const [{ showArchivedVaults }, setUserChainSettings] = useUserChainSettings();
  const archivedVaultsToggleLabelId = useId();

  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const onChange: TextFieldProps['onChange'] = e => {
    setSearch(e.currentTarget?.value);
    goToFirstPage();
  };

  const handleResetAll = () => {
    resetFilters();
    setSearch('');
  };

  // An empty group means no constraint: values are OR-ed within a group, and groups are
  // AND-ed together
  const filteredVaults = (vaults ?? []).filter(vault => {
    return (
      (vault.status !== VaultStatus.Inactive || userHasFunds(vault)) &&
      (filterCategories.length === 0 || filterCategories.includes(vault.category)) &&
      (filterVenues.length === 0 || filterVenues.includes(vault.venue)) &&
      (filterStatuses.length === 0 || filterStatuses.includes(vault.status)) &&
      (showArchivedVaults ||
        !isVaultArchived({ vault, nowMs: dataUpdatedAt, isUserDataUnavailable })) &&
      (!search || vault.stakedToken.symbol?.toLowerCase().includes(search?.toLowerCase()))
    );
  });

  const isXlOrUp = useBreakpointUp('xl');
  const { currentPage, pageItems, itemsPerPageCount, setCurrentPage } = useCardGridPagination({
    items: filteredVaults,
    columnCount: isXlOrUp ? 3 : 1,
  });

  function goToFirstPage() {
    if (currentPage > 0) {
      setCurrentPage(0);
    }
  }

  return (
    <div className="flex flex-col">
      <div className="pb-6">
        <div className="mb-6 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="venus-page-title">{t('vault.header')}</h1>
            <p className="venus-page-subtitle">{t('vault.description')}</p>
          </div>

          <button
            type="button"
            aria-haspopup="dialog"
            data-pointer-light=""
            onClick={() => setIsFormOpen(true)}
            className={cn(
              pointerLightClassNames,
              'group inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full border border-mode-switch bg-mode-switch py-0 pl-5 pr-2 text-sm font-semibold text-primary shadow-mode-switch backdrop-blur-raised backdrop-saturate-[1.3] transition-[background,border-color,box-shadow,color] duration-300 ease-out active:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto',
            )}
          >
            {t('vault.borrowerForm.button')}

            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-action shadow-action">
              <Icon
                name="plus"
                className="size-4 text-on-color transition-transform duration-300 group-hover:rotate-90"
              />
            </span>
          </button>
        </div>

        <VaultFormModal isOpen={isFormOpen} handleClose={() => setIsFormOpen(false)} />

        <div className="flex flex-col xl:flex-row xl:items-center gap-3">
          <TextField
            value={search}
            onChange={onChange}
            size="xs"
            leftIconSrc="magnifier"
            placeholder={t('vault.filter.inputPlaceholder')}
            className="w-full xl:w-60"
          />

          <div className="grid grid-cols-2 sm:flex gap-3 w-full xl:w-fit">
            <MultiSelect
              className={multiSelectClassName}
              options={categoryOptions}
              value={filterCategories}
              onChange={setCategories}
              placeholder={t('vault.filter.allCategories')}
              renderCount={count => t('vault.filter.nCategories', { count })}
              title={t('vault.filter.selectCategories')}
              resetLabel={t('vault.filter.reset')}
              searchPlaceholder={t('vault.filter.searchCategories')}
              noResultsLabel={t('multiSelect.noResults')}
              size="xs"
            />
            <MultiSelect
              className={multiSelectClassName}
              options={venueOptions}
              value={filterVenues}
              onChange={setVenues}
              placeholder={t('vault.filter.allVenues')}
              renderCount={count => t('vault.filter.nVenues', { count })}
              title={t('vault.filter.selectVenues')}
              resetLabel={t('vault.filter.reset')}
              searchPlaceholder={t('vault.filter.searchVenues')}
              noResultsLabel={t('multiSelect.noResults')}
              size="xs"
            />
            <MultiSelect
              className={multiSelectClassName}
              options={statusOptions}
              value={filterStatuses}
              onChange={setStatuses}
              placeholder={t('vault.filter.allStates')}
              renderCount={count => t('vault.filter.nStates', { count })}
              title={t('vault.filter.selectStates')}
              resetLabel={t('vault.filter.reset')}
              searchPlaceholder={t('vault.filter.searchStates')}
              noResultsLabel={t('multiSelect.noResults')}
              size="xs"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2 xl:ml-auto">
            <span id={archivedVaultsToggleLabelId} className="text-b1r whitespace-nowrap">
              {t('vault.filter.archivedVaultsToggle.label')}
            </span>

            <InfoIcon tooltip={t('vault.filter.archivedVaultsToggle.tooltip')} />

            <Toggle
              aria-labelledby={archivedVaultsToggleLabelId}
              value={showArchivedVaults}
              onChange={() => {
                setUserChainSettings({ showArchivedVaults: !showArchivedVaults });
                goToFirstPage();
              }}
            />
          </div>
        </div>
      </div>

      {filteredVaults.length === 0 ? (
        <NoResults iconName="vault" title={t('vault.filter.noResults')} onReset={handleResetAll} />
      ) : (
        <>
          <div
            className={cn('relative grid grid-cols-1 xl:grid-cols-3 gap-3', className)}
            {...props}
          >
            {pageItems.map(vault => (
              <VaultCard vault={vault} key={vault.key} />
            ))}
          </div>

          <Pagination
            className="mt-6"
            itemsCount={filteredVaults.length}
            itemsPerPageCount={itemsPerPageCount}
            onChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};
