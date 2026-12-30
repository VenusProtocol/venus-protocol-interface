import type BigNumber from 'bignumber.js';

import { TokenIcon } from 'components';
import { useTranslation } from 'libs/translations';
import type { Token } from 'types';
import { formatSmartDcaCents } from 'utilities';

export interface DialogTitleProps {
  token: Token;
  title: string;
  priceCents?: BigNumber;
  chips?: React.ReactNode;
}

export const DialogTitle: React.FC<DialogTitleProps> = ({ token, title, priceCents, chips }) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-start gap-3 text-left">
      <TokenIcon token={token} className="mt-1 size-10" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-lg leading-6 font-semibold">{title}</span>
        <span className="flex flex-wrap items-center gap-2 text-b1r text-secondary">
          {chips}
          <span>
            {t('smartDca.dialog.price')}{' '}
            <b className="font-semibold text-primary">
              {formatSmartDcaCents({ value: priceCents })}
            </b>
          </span>
        </span>
      </div>
    </div>
  );
};
