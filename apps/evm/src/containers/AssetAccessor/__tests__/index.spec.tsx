import { waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAddress from '__mocks__/models/address';
import { poolData } from '__mocks__/models/pools';
import { useGetPool } from 'clients/api';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';
import type { Asset, Pool } from 'types';

import AssetAccessor, { type AssetAccessorProps } from '..';

const mockUseGetPool = useGetPool as Mock;

const fakePool = poolData[0];
const fakeAsset = fakePool.assets[0];

const borrowProps: Omit<AssetAccessorProps, 'children'> = {
  poolComptrollerAddress: fakePool.comptrollerAddress,
  vToken: fakeAsset.vToken,
  action: 'borrow',
};

const supplyProps: Omit<AssetAccessorProps, 'children'> = {
  ...borrowProps,
  action: 'supply',
};

const fakeChildrenContent = 'Fake content';

const TestComponent = () => <>{fakeChildrenContent}</>;

const getCustomFakePool = ({
  pool = fakePool,
  asset = {},
}: {
  pool?: Pool;
  asset?: Partial<Asset>;
} = {}): Pool => ({
  ...pool,
  assets: pool.assets.map(currentAsset =>
    currentAsset.vToken.address === fakeAsset.vToken.address
      ? {
          ...currentAsset,
          ...asset,
        }
      : currentAsset,
  ),
});

const mockGetPool = (pool: Pool = fakePool) => {
  mockUseGetPool.mockImplementation(() => ({
    isLoading: false,
    data: {
      pool,
    },
  }));
};

describe('containers/AssetAccessor', () => {
  beforeEach(() => {
    mockGetPool();
  });

  it('renders without crashing', async () => {
    const { getByText } = renderComponent(
      <AssetAccessor {...borrowProps}>{() => <TestComponent />}</AssetAccessor>,
    );

    await waitFor(() => expect(getByText(fakeChildrenContent)).toBeInTheDocument());
  });

  it('renders a restricted asset notice when the asset is unavailable in the user country', async () => {
    mockGetPool(
      getCustomFakePool({
        asset: {
          isRestricted: true,
        },
      }),
    );

    const { getByText, queryByText } = renderComponent(
      <AssetAccessor {...borrowProps}>{() => <TestComponent />}</AssetAccessor>,
    );

    await waitFor(() => expect(getByText(en.assetAccessor.assetNotAvailable)).toBeInTheDocument());

    expect(queryByText(fakeChildrenContent)).toBeNull();
  });

  it.each([
    { action: 'withdraw' as const, position: { userSupplyBalanceTokens: new BigNumber(1) } },
    { action: 'repay' as const, position: { userBorrowBalanceTokens: new BigNumber(1) } },
  ])(
    'lets user $action a restricted asset when they have a position in it',
    async ({ action, position }) => {
      mockGetPool(getCustomFakePool({ asset: { isRestricted: true, ...position } }));

      const { getByText, queryByText } = renderComponent(
        <AssetAccessor {...borrowProps} action={action}>
          {() => <TestComponent />}
        </AssetAccessor>,
        { accountAddress: fakeAddress },
      );

      await waitFor(() => expect(getByText(fakeChildrenContent)).toBeInTheDocument());

      expect(queryByText(en.assetAccessor.assetNotAvailable)).toBeNull();
    },
  );

  it.each(['supply', 'borrow', 'withdraw', 'repay'] as const)(
    'does not let user %s a restricted asset when they have no position to exit with that action',
    async action => {
      mockGetPool(
        getCustomFakePool({
          asset: {
            isRestricted: true,
            userSupplyBalanceTokens: new BigNumber(action === 'withdraw' ? 0 : 1),
            userBorrowBalanceTokens: new BigNumber(action === 'repay' ? 0 : 1),
          },
        }),
      );

      const { getByText, queryByText } = renderComponent(
        <AssetAccessor {...borrowProps} action={action}>
          {() => <TestComponent />}
        </AssetAccessor>,
        { accountAddress: fakeAddress },
      );

      await waitFor(() =>
        expect(getByText(en.assetAccessor.assetNotAvailable)).toBeInTheDocument(),
      );

      expect(queryByText(fakeChildrenContent)).toBeNull();
    },
  );

  it('renders default announcement if the borrow action is disabled', async () => {
    mockGetPool(
      getCustomFakePool({
        asset: {
          disabledTokenActions: ['borrow'],
        },
      }),
    );

    const { getByText, queryByText } = renderComponent(
      <AssetAccessor {...borrowProps}>{() => <TestComponent />}</AssetAccessor>,
    );

    await waitFor(() =>
      expect(getByText(en.assetAccessor.disabledActionNotice.borrow)).toBeInTheDocument(),
    );

    expect(queryByText(fakeChildrenContent)).toBeNull();
  });

  it('renders default announcement if a non-borrow action is disabled', async () => {
    mockGetPool(
      getCustomFakePool({
        asset: {
          disabledTokenActions: ['supply'],
        },
      }),
    );

    const { getByText, queryByText } = renderComponent(
      <AssetAccessor {...supplyProps}>{() => <TestComponent />}</AssetAccessor>,
    );

    await waitFor(() =>
      expect(getByText(en.assetAccessor.disabledActionNotice.supply)).toBeInTheDocument(),
    );

    expect(queryByText(fakeChildrenContent)).toBeNull();
  });

  it('renders default announcement about borrow being disabled if the asset is not borrowable from the pool', async () => {
    mockGetPool(
      getCustomFakePool({
        asset: {
          isBorrowable: false,
          isBorrowableByUser: false,
        },
      }),
    );
    const { getByText, queryByText } = renderComponent(
      <AssetAccessor {...borrowProps}>{() => <TestComponent />}</AssetAccessor>,
    );

    await waitFor(() =>
      expect(getByText(en.assetAccessor.disabledActionNotice.borrow)).toBeInTheDocument(),
    );

    expect(queryByText(fakeChildrenContent)).toBeNull();
  });

  it('renders default announcement about borrow being disabled due to E-mode settings if the asset is not borrowable by the user', async () => {
    mockGetPool(
      getCustomFakePool({
        pool: {
          ...fakePool,
          userEModeGroup: fakePool.eModeGroups[0],
        },
        asset: {
          isBorrowableByUser: false,
        },
      }),
    );

    const { container, getByText, queryByText } = renderComponent(
      <AssetAccessor {...borrowProps}>{() => <TestComponent />}</AssetAccessor>,
    );

    await waitFor(() =>
      expect(container).toHaveTextContent(
        'Your E-mode settings do not allow you to borrow from this market.',
      ),
    );

    expect(getByText(en.eModeBanner.manageEModeButtonLabel)).toBeInTheDocument();
    expect(queryByText(fakeChildrenContent)).toBeNull();
  });

  it('renders default announcement about borrow being disabled due to isolation mode settings if the asset is not borrowable by the user', async () => {
    mockGetPool(
      getCustomFakePool({
        pool: {
          ...fakePool,
          userEModeGroup: fakePool.eModeGroups[2],
        },
        asset: {
          isBorrowableByUser: false,
        },
      }),
    );

    const { container, getByText, queryByText } = renderComponent(
      <AssetAccessor {...borrowProps}>{() => <TestComponent />}</AssetAccessor>,
    );

    await waitFor(() =>
      expect(container).toHaveTextContent(
        'Your isolation mode settings do not allow you to borrow from this market.',
      ),
    );

    expect(getByText(en.eModeBanner.manageEModeButtonLabel)).toBeInTheDocument();
    expect(queryByText(fakeChildrenContent)).toBeNull();
  });

  it('fetches the correct pool and asset and passes them to the children render function', async () => {
    let fetchedPool: Pool | undefined;
    let fetchedAsset: Asset | undefined;

    renderComponent(
      <AssetAccessor {...borrowProps}>
        {({ asset, pool }) => {
          fetchedPool = pool;
          fetchedAsset = asset;

          return <TestComponent />;
        }}
      </AssetAccessor>,
      {
        accountAddress: fakeAddress,
      },
    );

    await waitFor(() => expect(fetchedPool).toBe(fakePool));
    expect(fetchedAsset).toBe(fakeAsset);
    expect(mockUseGetPool).toHaveBeenCalledWith({
      poolComptrollerAddress: fakePool.comptrollerAddress,
      accountAddress: fakeAddress,
    });
  });

  it('renders children if user has connected their wallet and enabled token', async () => {
    const { getByText } = renderComponent(
      <AssetAccessor {...borrowProps}>{() => <TestComponent />}</AssetAccessor>,
      {
        accountAddress: fakeAddress,
      },
    );

    await waitFor(() => expect(getByText(fakeChildrenContent)).toBeInTheDocument());
  });
});
