import { fireEvent, screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';

import { Dropdown } from '..';

vi.mock('hooks/responsive', async () => {
  const actual = await vi.importActual<typeof import('hooks/responsive')>('hooks/responsive');

  return {
    ...actual,
    useBreakpointUp: () => true,
  };
});

const WINDOW_HEIGHT = 700;
const MENU_HEIGHT = 300;

const renderDropdown = ({ triggerTop }: { triggerTop: number }) => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ x: 100, y: triggerTop, width: 120, height: 40 }),
  );
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(MENU_HEIGHT);

  renderComponent(
    <Dropdown renderMenuInPortal optionsDom={() => <p>Menu content</p>}>
      {({ handleToggleDropdown }) => (
        <button type="button" onClick={handleToggleDropdown}>
          Open
        </button>
      )}
    </Dropdown>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Open' }));

  return screen.getByText('Menu content').closest<HTMLElement>('.fixed');
};

describe('Dropdown', () => {
  beforeEach(() => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(WINDOW_HEIGHT);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens the portal menu below the trigger when it fits there', () => {
    const menu = renderDropdown({ triggerTop: 100 });

    expect(menu).toHaveStyle({ top: '140px' });
    expect(menu?.style.bottom).toBe('');
  });

  it('opens the portal menu above the trigger when it does not fit below', () => {
    const menu = renderDropdown({ triggerTop: 560 });

    expect(menu).toHaveStyle({ bottom: '140px' });
    expect(menu?.style.top).toBe('');
  });
});
