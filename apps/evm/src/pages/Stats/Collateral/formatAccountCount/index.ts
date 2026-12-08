import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { formatInteger } from '../../formatInteger';

export const formatAccountCount = (accountCount?: number | null) =>
  typeof accountCount === 'number' ? formatInteger(String(accountCount)) : PLACEHOLDER_KEY;
