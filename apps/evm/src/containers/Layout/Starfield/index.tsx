import useMediaQuery from '@mui/material/useMediaQuery';
import { useIsMdDown } from 'hooks/responsive';
import { StarCanvas } from './StarCanvas';
import { StillStars } from './StillStars';
import './starfield.css';

export const Starfield: React.FC = () => {
  const isCompact = useIsMdDown();
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  if (isCompact) {
    return undefined;
  }

  return (
    <div className="venus-starfield" aria-hidden="true">
      {prefersReducedMotion ? (
        <div className="venus-starfield__still-layer">
          <StillStars />
        </div>
      ) : (
        <div className="venus-starfield__motion">
          <StarCanvas />
        </div>
      )}
    </div>
  );
};
