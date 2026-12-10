import { cn } from '@venusprotocol/ui';
import type BigNumber from 'bignumber.js';

import { Select, type SelectOption, TextField, TokenIcon } from 'components';
import { SMART_DCA_AMOUNT_DECIMAL_PLACES } from 'constants/smartDca';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPair } from 'types';
import {
  formatPercentageToReadableValue,
  formatSmartDcaTokens,
  sanitizeSmartDcaAmount,
} from 'utilities';

export interface AmountFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  pair: SmartDcaPair;
  stablePairs?: SmartDcaPair[];
  onPairChange?: (pairId: number) => void;
  hint: string;
  error?: string;
  balanceTokens?: BigNumber;
  onMaxClick?: () => void;
  disabled?: boolean;
}

export const AmountField: React.FC<AmountFieldProps> = ({
  id,
  label,
  value,
  onChange,
  pair,
  stablePairs = [],
  onPairChange,
  hint,
  error,
  balanceTokens,
  onMaxClick,
  disabled,
}) => {
  const { t } = useTranslation();

  const options: SelectOption<number>[] = stablePairs.map(stablePair => ({
    value: stablePair.pairId,
    label: ({ isRenderedInButton }) =>
      isRenderedInButton ? (
        <span className="inline-flex items-center gap-2">
          <TokenIcon token={stablePair.stableToken} className="size-5" />
          {stablePair.stableToken.symbol}
        </span>
      ) : (
        <span className="flex w-full items-center justify-between gap-6">
          <span className="inline-flex items-center gap-2">
            <TokenIcon token={stablePair.stableToken} className="size-5" />
            {stablePair.stableToken.symbol}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-secondary">
            <span className="font-semibold text-success">
              {formatPercentageToReadableValue(stablePair.stableApyPercentage)}
            </span>
            {t('smartDca.form.whileWaiting')}
          </span>
        </span>
      ),
  }));

  const hasError = !!error;

  return (
    <TextField
      id={id}
      label={label}
      value={value}
      inputMode="decimal"
      autoComplete="off"
      placeholder="0"
      disabled={disabled}
      hasError={hasError}
      inputClassName="text-lg"
      onChange={event =>
        onChange(sanitizeSmartDcaAmount(event.currentTarget.value, SMART_DCA_AMOUNT_DECIMAL_PLACES))
      }
      topRightAdornment={
        balanceTokens ? (
          <span className="text-xs text-secondary">
            {t('smartDca.form.balance')}{' '}
            <span className="font-semibold text-primary">
              {formatSmartDcaTokens({
                value: balanceTokens,
                token: pair.stableToken,
                isStable: true,
              })}
            </span>
          </span>
        ) : undefined
      }
      rightAdornment={
        <div className="flex items-center gap-2">
          {!!onMaxClick && (
            <button
              type="button"
              className="cursor-pointer px-1 text-sm font-semibold text-brand hover:text-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
              disabled={disabled || !balanceTokens || balanceTokens.isZero()}
              onClick={onMaxClick}
            >
              {t('smartDca.form.max')}
            </button>
          )}

          {options.length > 1 && onPairChange ? (
            <Select
              value={pair.pairId}
              options={options}
              onChange={value => onPairChange(Number(value))}
              size="small"
              variant="tertiary"
              menuTitle={t('smartDca.form.payWith')}
              menuPosition="right"
              disabled={disabled}
              buttonClassName="h-[39px]"
            />
          ) : (
            <span className="inline-flex items-center gap-2 px-2 text-sm">
              <TokenIcon token={pair.stableToken} className="size-5" />
              {pair.stableToken.symbol}
            </span>
          )}
        </div>
      }
      description={
        <p
          className={cn('text-sm', hasError ? 'text-danger' : 'text-secondary')}
          role={hasError ? 'alert' : 'note'}
        >
          {error ?? hint}
        </p>
      }
    />
  );
};
