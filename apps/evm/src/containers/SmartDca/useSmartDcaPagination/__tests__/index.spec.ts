import { useSearchParams } from 'react-router';
import type { Mock } from 'vitest';

import { renderHook } from 'testUtils/render';

import { useSmartDcaPagination } from '..';

vi.mock('react-router', async () => {
  const actual = (await vi.importActual('react-router')) as any;

  return {
    ...actual,
    useSearchParams: vi.fn(),
  };
});

const paramKey = 'dcaPlansPageBTCB';

const mockSearchParams = (search: string) => {
  const setSearchParams = vi.fn();
  (useSearchParams as Mock).mockImplementation(() => [
    new URLSearchParams(search),
    setSearchParams,
  ]);
  return setSearchParams;
};

const applyUpdate = (setSearchParams: Mock, search: string) =>
  setSearchParams.mock.calls[0][0](new URLSearchParams(search)).toString();

describe('useSmartDcaPagination', () => {
  it('starts on the first page without writing the param', () => {
    const setSearchParams = mockSearchParams('chainId=97');

    const { result } = renderHook(() => useSmartDcaPagination({ paramKey }));

    expect(result.current.currentPage).toBe(0);
    expect(setSearchParams).not.toHaveBeenCalled();
  });

  it('reads the page from the param', () => {
    mockSearchParams(`chainId=97&${paramKey}=3`);

    const { result } = renderHook(() => useSmartDcaPagination({ paramKey }));

    expect(result.current.currentPage).toBe(2);
  });

  it('writes the param when the page changes', () => {
    const setSearchParams = mockSearchParams('chainId=97');

    const { result } = renderHook(() => useSmartDcaPagination({ paramKey }));
    result.current.setCurrentPage(1);

    expect(applyUpdate(setSearchParams, 'chainId=97')).toBe(`chainId=97&${paramKey}=2`);
  });

  it('removes an invalid param', () => {
    const setSearchParams = mockSearchParams(`chainId=97&${paramKey}=abc`);

    const { result } = renderHook(() => useSmartDcaPagination({ paramKey }));

    expect(result.current.currentPage).toBe(0);
    expect(setSearchParams).toHaveBeenCalledWith(expect.any(Function), { replace: true });
    expect(applyUpdate(setSearchParams, `chainId=97&${paramKey}=abc`)).toBe('chainId=97');
  });
});
