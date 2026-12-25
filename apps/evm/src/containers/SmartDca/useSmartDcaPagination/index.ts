import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

export interface UseSmartDcaPaginationInput {
  paramKey: string;
}

export interface UseSmartDcaPaginationOutput {
  currentPage: number;
  setCurrentPage: (newPageIndex: number) => void;
}

export const useSmartDcaPagination = ({
  paramKey,
}: UseSmartDcaPaginationInput): UseSmartDcaPaginationOutput => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = searchParams.get(paramKey);
  const parsedPage = pageParam === null ? undefined : Number(pageParam);
  const isValidPage = parsedPage !== undefined && Number.isInteger(parsedPage) && parsedPage >= 1;
  const isInvalidPage = parsedPage !== undefined && !isValidPage;

  useEffect(() => {
    if (isInvalidPage) {
      setSearchParams(
        currentSearchParams => {
          const newSearchParams = new URLSearchParams(currentSearchParams);
          newSearchParams.delete(paramKey);
          return newSearchParams;
        },
        { replace: true },
      );
    }
  }, [isInvalidPage, paramKey, setSearchParams]);

  const setCurrentPage = (newPageIndex: number) =>
    setSearchParams(currentSearchParams => {
      const newSearchParams = new URLSearchParams(currentSearchParams);
      newSearchParams.set(paramKey, String(newPageIndex + 1));
      return newSearchParams;
    });

  return {
    currentPage: isValidPage ? parsedPage - 1 : 0,
    setCurrentPage,
  };
};
