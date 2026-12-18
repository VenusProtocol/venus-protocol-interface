import { filterBySearchQuery } from 'utilities/filterBySearchQuery';

import { getSearchText } from '../getSearchText';
import type { MultiSelectOption } from '../types';

export const filterOptions = (options: MultiSelectOption[], query: string) =>
  filterBySearchQuery({ items: options, query, getSearchText });
