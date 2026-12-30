import { fireEvent, screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Tabs } from '..';

const tabs = [
  { id: 'first', title: 'First', content: 'First content' },
  { id: 'second', title: 'Second', content: 'Second content' },
];

describe('Tabs', () => {
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  const scrollIntoViewMock = vi.fn();

  beforeEach(() => {
    scrollIntoViewMock.mockClear();
    Element.prototype.scrollIntoView = scrollIntoViewMock;
  });

  afterEach(() => {
    Element.prototype.scrollIntoView = originalScrollIntoView;
  });

  it('scrolls the active tab into view on load and on change', () => {
    renderComponent(
      <Tabs tabs={tabs} variant="tertiary" initialActiveTabId="second" scrollActiveTabIntoView />,
    );

    expect(scrollIntoViewMock.mock.contexts).toEqual([
      screen.getByRole('button', { name: 'Second' }),
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'First' }));

    expect(scrollIntoViewMock.mock.contexts.at(-1)).toBe(
      screen.getByRole('button', { name: 'First' }),
    );
  });

  it('does not scroll by default', () => {
    renderComponent(<Tabs tabs={tabs} variant="tertiary" />);

    fireEvent.click(screen.getByRole('button', { name: 'Second' }));

    expect(scrollIntoViewMock).not.toHaveBeenCalled();
  });
});
