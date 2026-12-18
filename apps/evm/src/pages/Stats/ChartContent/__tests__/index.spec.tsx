import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { ChartContent, type ChartContentProps } from '..';

const baseProps: ChartContentProps = {
  isLoading: false,
  isUnavailable: false,
  unavailableMessage: 'Unavailable',
  isEmpty: false,
  noDataMessage: 'No data',
  children: <div data-testid="chart" />,
};

describe('pages/Stats/ChartContent', () => {
  it('renders the spinner first when loading', () => {
    renderComponent(<ChartContent {...baseProps} isLoading isUnavailable isEmpty />);

    expect(screen.getByAltText('Spinner')).toBeInTheDocument();
    expect(screen.queryByText('Unavailable')).not.toBeInTheDocument();
    expect(screen.queryByText('No data')).not.toBeInTheDocument();
    expect(screen.queryByTestId('chart')).not.toBeInTheDocument();
  });

  it('renders the unavailable message before the empty message', () => {
    renderComponent(<ChartContent {...baseProps} isUnavailable isEmpty />);

    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.queryByText('No data')).not.toBeInTheDocument();
    expect(screen.queryByTestId('chart')).not.toBeInTheDocument();
  });

  it('renders the empty message when there is no data', () => {
    renderComponent(<ChartContent {...baseProps} isEmpty />);

    expect(screen.getByText('No data')).toBeInTheDocument();
    expect(screen.queryByTestId('chart')).not.toBeInTheDocument();
  });

  it('renders the chart otherwise', () => {
    renderComponent(<ChartContent {...baseProps} />);

    expect(screen.getByTestId('chart')).toBeInTheDocument();
  });
});
