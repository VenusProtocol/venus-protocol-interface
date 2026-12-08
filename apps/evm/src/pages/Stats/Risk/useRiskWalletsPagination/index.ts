import { useUrlPagination } from 'hooks/useUrlPagination';

export const useRiskWalletsPagination = (paramKey: string) => {
  const { currentPage, setCurrentPage } = useUrlPagination({ paramKey });

  // Each page change adds a browser history entry
  const resetToFirstPage = () => {
    if (currentPage !== 0) {
      setCurrentPage(0);
    }
  };

  return { currentPage, setCurrentPage, resetToFirstPage };
};
