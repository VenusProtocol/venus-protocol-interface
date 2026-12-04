import { PLACEHOLDER_KEY } from 'constants/placeholders';
import type { TxAmount } from 'types';
import { formatCentsToReadableValue, formatTokensToReadableValue } from 'utilities';

import type { EventProps } from '../../Event';

export const formatSmartDcaAmountEvent = (amount: TxAmount, source: string): EventProps => ({
  token: amount.token,
  title: formatTokensToReadableValue({ token: amount.token, value: amount.amountTokens }),
  description: `${
    Number.isNaN(amount.amountCents)
      ? PLACEHOLDER_KEY
      : formatCentsToReadableValue({ value: amount.amountCents })
  } • ${source}`,
});
