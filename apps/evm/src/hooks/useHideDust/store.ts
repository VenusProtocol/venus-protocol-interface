import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type HideDustSide = 'supply' | 'borrow';

type HideDustSettings = Partial<Record<HideDustSide, boolean>>;

interface State {
  settings: Record<string, HideDustSettings>;
  setIsDustHidden: (input: {
    accountAddress: string;
    side: HideDustSide;
    isDustHidden: boolean;
  }) => void;
}

export const useStore = create<State>()(
  persist(
    set => ({
      settings: {},
      setIsDustHidden: ({ accountAddress, side, isDustHidden }) =>
        set(state => {
          const key = accountAddress.toLowerCase();

          return {
            settings: {
              ...state.settings,
              [key]: { ...state.settings[key], [side]: isDustHidden },
            },
          };
        }),
    }),
    {
      name: 'venus-hide-dust',
    },
  ),
);
