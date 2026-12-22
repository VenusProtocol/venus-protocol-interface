import { chains } from '@venusprotocol/chains';
import { cn } from '@venusprotocol/ui';
import { ChainId } from 'types';

export interface SunsetHorizonProps {
  chainIds: ChainId[];
  className?: string;
}

export const SunsetHorizon: React.FC<SunsetHorizonProps> = ({ chainIds, className }) => (
  <div
    aria-hidden="true"
    className={cn(
      'relative shrink-0 [--sunset-glow:.42] [--sunset-line:.9] [--sunset-sun:.42] light:[--sunset-glow:.26] light:[--sunset-line:.7] light:[--sunset-sun:.3]',
      className,
    )}
  >
    <span className="sunset-horizon-line absolute inset-x-0 top-12 h-px max-sm:top-9" />

    <div className="absolute inset-x-0 top-0 z-10 flex h-12 items-end justify-center overflow-hidden max-sm:h-9">
      {chainIds.map(chainId => (
        <span
          key={chainId}
          className={cn(
            'relative -mb-[13px] flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full not-first:ml-3 shadow-[0_0_0_2px_var(--color-surface-popup)]',
            'max-sm:-mb-2 max-sm:size-5 max-sm:not-first:-ml-[5px] max-sm:shadow-[0_0_0_1.5px_var(--color-surface-popup)]',
            chainId === ChainId.ARBITRUM_ONE && 'bg-[#213147]',
          )}
        >
          <img
            src={chains[chainId].iconSrc}
            alt=""
            className={cn(
              'relative block',
              chainId === ChainId.ARBITRUM_ONE ? 'size-[82%]' : 'size-full',
            )}
          />

          {chainId === ChainId.BASE_MAINNET && (
            <span className="absolute top-[45.6%] left-0 h-[8.6%] w-[66.5%] bg-white" />
          )}
        </span>
      ))}
    </div>

    <span className="sunset-sun pointer-events-none absolute top-[13px] left-1/2 -ml-[75px] h-[70px] w-[150px] rounded-full max-sm:top-6 max-sm:-ml-5 max-sm:h-6 max-sm:w-10" />

    <span className="sunset-glow pointer-events-none absolute top-0 left-1/2 -ml-[150px] h-24 w-[300px] rounded-full max-sm:top-4 max-sm:-ml-7 max-sm:h-10 max-sm:w-14" />
  </div>
);
