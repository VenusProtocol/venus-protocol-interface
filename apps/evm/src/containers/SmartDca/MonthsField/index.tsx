import { TertiaryButton } from '@venusprotocol/ui';

import { TextField } from 'components';
import { useTranslation } from 'libs/translations';

export interface MonthsFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  minMonths: number;
  maxMonths: number;
  hasError: boolean;
  disabled?: boolean;
  footer?: React.ReactNode;
}

export const MonthsField: React.FC<MonthsFieldProps> = ({
  id,
  value,
  onChange,
  minMonths,
  maxMonths,
  hasError,
  disabled,
  footer,
}) => {
  const { t } = useTranslation();
  const months = Number.parseInt(value, 10);
  const currentMonths = Number.isFinite(months) ? months : minMonths;

  const setMonths = (newMonths: number) =>
    onChange(String(Math.min(maxMonths, Math.max(minMonths, newMonths))));

  return (
    <div className="flex flex-col gap-2">
      <TextField
        id={id}
        label={t('smartDca.form.spreadOver')}
        value={value}
        inputMode="numeric"
        autoComplete="off"
        disabled={disabled}
        hasError={hasError}
        inputClassName="text-right text-lg"
        inputContainerClassName="px-2"
        onChange={event => onChange(event.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 3))}
        leftAdornment={
          <TertiaryButton
            size="sm"
            className="size-9 p-0 text-[1.125rem]"
            aria-label={t('smartDca.form.oneMonthLess')}
            disabled={disabled || currentMonths <= minMonths}
            onClick={() => setMonths(currentMonths - 1)}
          >
            −
          </TertiaryButton>
        }
        rightAdornment={
          <div className="flex items-center gap-2">
            <span className="w-14 text-sm text-secondary">
              {t('smartDca.form.months', { count: currentMonths })}
            </span>
            <TertiaryButton
              size="sm"
              className="size-9 p-0 text-[1.125rem]"
              aria-label={t('smartDca.form.oneMonthMore')}
              disabled={disabled || currentMonths >= maxMonths}
              onClick={() => setMonths(currentMonths + 1)}
            >
              +
            </TertiaryButton>
          </div>
        }
        description={
          hasError ? (
            <p className="text-danger" role="alert">
              {t('smartDca.error.monthsOutOfRange', { min: minMonths, max: maxMonths })}
            </p>
          ) : undefined
        }
      />

      {footer}
    </div>
  );
};
