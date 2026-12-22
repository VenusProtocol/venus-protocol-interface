export interface FilterBySearchQueryInput<TItem> {
  items: TItem[];
  query: string;
  getSearchText: (item: TItem) => string;
}

export const filterBySearchQuery = <TItem>({
  items,
  query,
  getSearchText,
}: FilterBySearchQueryInput<TItem>) => {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return items;
  }

  const startsWithQuery: TItem[] = [];
  const containsQuery: TItem[] = [];

  items.forEach(item => {
    const searchText = getSearchText(item).toLowerCase();

    if (searchText.startsWith(normalizedQuery)) {
      startsWithQuery.push(item);
    } else if (searchText.includes(normalizedQuery)) {
      containsQuery.push(item);
    }
  });

  return [...startsWithQuery, ...containsQuery];
};
