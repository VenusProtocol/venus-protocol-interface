import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { UpdatedAtLabel } from '..';

const initialTimeZone = process.env.TZ;

describe('UpdatedAtLabel', () => {
  afterEach(() => {
    process.env.TZ = initialTimeZone;
  });

  it('shows the snapshot time with the date format of the app language', () => {
    process.env.TZ = 'UTC';

    renderComponent(
      <UpdatedAtLabel asOf={{ blockNumber: '1', blockTimestamp: '2026-11-30T07:30:00.000Z' }} />,
    );

    expect(screen.getByText('Updated Nov 30, 2026 7:30 AM')).toBeInTheDocument();
  });

  it('shows nothing when there is no snapshot time', () => {
    renderComponent(<UpdatedAtLabel asOf={null} />);

    expect(screen.queryByText(/Updated/)).not.toBeInTheDocument();
  });
});
