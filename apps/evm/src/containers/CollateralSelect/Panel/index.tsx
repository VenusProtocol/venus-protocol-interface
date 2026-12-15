import { cn } from '@venusprotocol/ui';
import { Icon, InfoIcon, TextField, TokenIcon } from 'components';
import { useBreakpointUp } from 'hooks/responsive';
import { useTranslation } from 'libs/translations';
import { useLayoutEffect, useRef, useState } from 'react';
import { areTokensEqual, filterBySearchQuery, formatPercentageToReadableValue } from 'utilities';

import { MAX_VISIBLE_OPTION_COUNT } from '../constants';
import type { CollateralOption } from '../types';

export interface PanelProps {
  options: CollateralOption[];
  value: CollateralOption;
  onSelect: (option: CollateralOption) => void;
}

export const Panel: React.FC<PanelProps> = ({ options, value, onSelect }) => {
  const { t } = useTranslation();
  const isMdOrUp = useBreakpointUp('md');
  const [query, setQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [minWidthPx, setMinWidthPx] = useState<number>();

  useLayoutEffect(() => {
    setMinWidthPx(panelRef.current?.offsetWidth);
  }, []);

  const getOptionLabel = ({ asset, token }: CollateralOption) => {
    const { underlyingToken } = asset.vToken;

    return areTokensEqual(token, underlyingToken)
      ? token.symbol
      : t('lite.collateralSelect.optionLabel', {
          symbol: token.symbol,
          marketSymbol: underlyingToken.symbol,
        });
  };

  const isSearchEnabled = options.length > MAX_VISIBLE_OPTION_COUNT;
  const visibleOptions = filterBySearchQuery({
    items: options,
    query,
    getSearchText: getOptionLabel,
  });
  const isScrollable = visibleOptions.length > MAX_VISIBLE_OPTION_COUNT;

  const handleQueryChange = (newQuery: string) => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }

    setIsScrolled(false);
    setQuery(newQuery);
  };

  return (
    <div ref={panelRef} className="min-w-full md:pt-3" style={{ minWidth: `${minWidthPx ?? 0}px` }}>
      {isMdOrUp && (
        <p className="px-4 pb-3 text-b1s text-primary">{t('lite.collateralSelect.title')}</p>
      )}

      {isSearchEnabled && (
        <div className="px-4 pb-3">
          <TextField
            size="xs"
            value={query}
            onChange={event => handleQueryChange(event.currentTarget.value)}
            placeholder={t('lite.filters.searchCollateral')}
            aria-label={t('lite.filters.searchCollateral')}
            autoFocus={isMdOrUp}
            leftIconSrc="magnifier"
            inputContainerClassName="px-3"
            rightAdornment={
              query ? (
                <button
                  type="button"
                  onClick={() => handleQueryChange('')}
                  aria-label={t('multiSelect.clearSearch')}
                  className="flex size-5 cursor-pointer items-center justify-center text-secondary hover:text-primary"
                >
                  <Icon name="close" className="size-3" />
                </button>
              ) : undefined
            }
            className="w-full"
          />
        </div>
      )}

      <div className="grid grid-cols-[1fr_5rem_5rem] items-center gap-x-3 px-4 pb-2 text-b1r text-secondary">
        <span>{t('lite.collateralSelect.asset')}</span>

        <span className="inline-flex items-center justify-end gap-x-1">
          {t('lite.collateralSelect.maxLtv')}
          <InfoIcon tooltip={t('lite.collateralSelect.maxLtvTooltip')} />
        </span>

        <span className="inline-flex items-center justify-end gap-x-1">
          {t('lite.collateralSelect.liquidationThreshold')}
          <InfoIcon tooltip={t('lite.collateralSelect.liquidationThresholdTooltip')} />
        </span>
      </div>

      {isScrollable && isScrolled && <div className="border-b border-subtle" />}

      <div
        ref={listRef}
        onScroll={event => setIsScrolled(event.currentTarget.scrollTop > 0)}
        className={cn(isScrollable && 'max-h-67.5 overflow-y-auto overscroll-contain')}
      >
        {visibleOptions.length === 0 ? (
          <p className="px-4 py-3 text-b1r text-secondary">{t('multiSelect.noResults')}</p>
        ) : (
          visibleOptions.map(option => {
            const { asset, token } = option;
            const isSelected =
              asset.vToken.address === value.asset.vToken.address &&
              areTokensEqual(token, value.token);

            return (
              <button
                key={`${asset.vToken.address}-${token.address}`}
                type="button"
                onClick={() => onSelect(option)}
                className={cn(
                  'grid w-full cursor-pointer grid-cols-[1fr_5rem_5rem] items-center gap-x-3 px-4 py-3 text-left text-b1r tabular-nums hover:bg-hover',
                  isSelected && 'bg-selected',
                )}
              >
                <span className="flex min-w-0 items-center gap-x-2">
                  <TokenIcon token={token} className="shrink-0" />
                  <span className="truncate">{getOptionLabel(option)}</span>
                </span>

                <span className="text-right">
                  {formatPercentageToReadableValue(asset.collateralFactor * 100)}
                </span>

                <span className="flex items-center justify-end gap-x-1">
                  {formatPercentageToReadableValue(asset.liquidationThresholdPercentage)}
                  <Icon
                    name="mark"
                    className={cn('size-4 shrink-0 text-success', !isSelected && 'invisible')}
                  />
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
