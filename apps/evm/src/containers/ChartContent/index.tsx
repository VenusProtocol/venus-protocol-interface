import { Spinner } from 'components';

export interface ChartContentProps {
  isLoading: boolean;
  isUnavailable: boolean;
  unavailableMessage: string;
  isEmpty?: boolean;
  noDataMessage?: string;
  children: React.ReactNode;
}

export const ChartContent: React.FC<ChartContentProps> = ({
  isLoading,
  isUnavailable,
  unavailableMessage,
  isEmpty = false,
  noDataMessage,
  children,
}) => {
  if (isLoading) {
    return <Spinner />;
  }

  if (isUnavailable) {
    return <p className="text-secondary">{unavailableMessage}</p>;
  }

  if (isEmpty) {
    return <p className="text-secondary">{noDataMessage}</p>;
  }

  return children;
};
