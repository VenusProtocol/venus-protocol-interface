import { Spinner } from 'components';

export interface SectionSpinnerProps {
  // Sets about the height of the loaded section, so the sections below stay in place
  className: string;
}

export const SectionSpinner: React.FC<SectionSpinnerProps> = ({ className }) => (
  <div className={className}>
    <div className="flex h-26 items-center justify-center">
      <Spinner />
    </div>
  </div>
);
