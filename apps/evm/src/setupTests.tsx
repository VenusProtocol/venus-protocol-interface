// react-testing-library renders your components to document.body,
// this adds jest-dom's custom assertions
import '@testing-library/jest-dom';
import initializeLibraries from 'initializeLibraries';
import type { PropsWithChildren } from 'react';
import type { Mock } from 'vitest';
// Polyfill "window.fetch"
import 'whatwg-fetch';

import tokens, { xvs } from '__mocks__/models/tokens';
import vTokens from '__mocks__/models/vTokens';
import type { Config } from 'config';
import { NULL_ADDRESS } from 'constants/address';
import useTokenApproval from 'hooks/useTokenApproval';
import { extractEnumValues } from 'utilities/extractEnumValues';

vi.mock('__mocks__/utilities/getTokenIconSrc', () => ({
  getTokenIconSrc: ({ symbol }: { symbol: string }) => `fake-${symbol.toLowerCase()}-asset`,
}));

const localStorageState = new Map<string, string>();

const localStorageMock: Storage = {
  clear: () => {
    localStorageState.clear();
  },
  getItem: key => localStorageState.get(key) ?? null,
  key: index => Array.from(localStorageState.keys())[index] ?? null,
  get length() {
    return localStorageState.size;
  },
  removeItem: key => {
    localStorageState.delete(key);
  },
  setItem: (key, value) => {
    localStorageState.set(key, value);
  },
};

Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: window.localStorage ?? localStorageMock,
});

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: window.localStorage,
});

// jsdom does not implement ResizeObserver
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    onchange: undefined,
    dispatchEvent: () => false,
  }),
});

// Mock config
vi.mock('config', async () => {
  const actual = await vi.importActual('config');
  const actualConfig = actual.default as Config;

  const fakeConfig: Config = {
    environment: 'ci',
    network: 'testnet',
    apiUrl: 'fakeApiUrl',
    wsApiUrl: 'fakeWsApiUrl',
    rpcUrls: actualConfig.rpcUrls,
    isSafeApp: false,
    sentryDsn: 'fakeSentryDsn',
    posthog: {
      apiKey: 'fakePostHostApiKey',
      hostUrl: 'fakePostHogHostUrl',
    },
    zyFiApiKey: 'fakeZyFiApiKey',
    biconomyApiKey: 'fakeBiconomyApiKey',
    safeApiKey: 'fakeSafeApiKey',
  };

  return {
    default: fakeConfig,
  };
});

vi.mock('clients/api');

const mockedQueryClient = vi.hoisted(() => ({
  fetchQuery: vi.fn(({ queryFn }) => queryFn()),
  invalidateQueries: vi.fn(),
}));
vi.mock('clients/api/queryClient', () => ({
  queryClient: mockedQueryClient,
}));

vi.mock('@rainbow-me/rainbowkit', async () => {
  const actual = await vi.importActual('@rainbow-me/rainbowkit');

  return {
    ...actual,
    RainbowKitProvider: ({ children }: PropsWithChildren) => children,
    useConnectModal: () => ({
      connectModalOpen: false,
      openConnectModal: vi.fn(),
    }),
  };
});

vi.mock('hooks/useIsFeatureEnabled');
vi.mock('hooks/useTokenApproval');
vi.mock('hooks/useSendTransaction');
vi.mock('hooks/useGetContractAddress');
vi.mock('hooks/useUserChainSettings');
vi.mock('hooks/useSimulatePoolMutations');
vi.mock('hooks/useGetUserPrimeV1Info');
vi.mock('libs/analytics');
vi.mock('libs/tokens');
vi.mock('libs/wallet');
vi.mock('components/Redirect');
vi.mock('components/Carousel');
vi.mock('hooks/useDebounceValue', () => ({
  default: (value: unknown) => value,
}));

vi.mock('@venusprotocol/chains', async () => {
  const actual = (await vi.importActual('@venusprotocol/chains')) as any;
  const chainIds = extractEnumValues(actual.ChainId);

  return {
    ...actual,
    tokens: chainIds.reduce(
      (acc, chainId) => ({
        ...acc,
        [chainId]: tokens,
      }),
      {},
    ),
    vTokens: chainIds.reduce(
      (acc, chainId) => ({
        ...acc,
        [chainId]: vTokens,
      }),
      {},
    ),
  };
});

// Mock zustand library (optimized state manager)
vi.mock('zustand');

// Mock React Markdown library
vi.mock('@uiw/react-md-editor', () => ({
  default: ({
    onChange,
    previewOptions: _previewOptions,
    textareaProps: _textareaProps,
    commands: _commands,
    ...otherProps
  }: any) => <input onChange={e => onChange(e.currentTarget.value)} {...otherProps} />,
  commands: {
    title1: '',
    title2: '',
    title3: '',
    title4: '',
    unorderedListCommand: '',
    link: '',
    bold: '',
    italic: '',
  },
}));
vi.mock('@uiw/react-markdown-preview', () => ({
  default: ({ content: _content, ...otherProps }: any) => <p {...otherProps}>content</p>,
}));

// Mock chart library
vi.mock('recharts');

// Mock K-line chart library
vi.mock('klinecharts');

// Mock @radix-ui/react-slider library
vi.mock('@radix-ui/react-slider');

initializeLibraries();

global.fetch = vi.fn();
// @ts-ignore this is work around to fix an issue where certain vitest functions do not work
// properly when using fake timers (see
// https://github.com/testing-library/react-hooks-testing-library/issues/631)
global.jest = vi;

const useTokenApprovalOriginalOutput = useTokenApproval(
  // These aren't used since useTokenApproval is mocked
  {
    token: xvs,
    spenderAddress: NULL_ADDRESS,
    accountAddress: NULL_ADDRESS,
  },
);

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.clear();

  (useTokenApproval as Mock).mockImplementation(() => useTokenApprovalOriginalOutput);
});
