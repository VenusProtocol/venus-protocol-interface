import { fireEvent, screen } from '@testing-library/react';
import type { Mock } from 'vitest';

import { useAnalytics } from 'libs/analytics';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';

import { VAULT_FORM_URL, VaultFormModal } from '..';

const captureAnalyticEventMock = vi.fn();

describe('VaultFormModal', () => {
  beforeEach(() => {
    (useAnalytics as Mock).mockImplementation(() => ({
      captureAnalyticEvent: captureAnalyticEventMock,
    }));
  });

  it('renders nothing when closed', () => {
    renderComponent(<VaultFormModal isOpen={false} handleClose={vi.fn()} />);

    expect(screen.queryByText(en.vault.borrowerForm.modalTitle)).not.toBeInTheDocument();
    expect(captureAnalyticEventMock).not.toHaveBeenCalled();
  });

  it('embeds the borrower form with a spinner until it loads and a fallback link', () => {
    renderComponent(<VaultFormModal isOpen handleClose={vi.fn()} />);

    expect(screen.getByText(en.vault.borrowerForm.modalTitle)).toBeInTheDocument();

    const iframe = screen.getByTitle(en.vault.borrowerForm.iframeTitle);
    expect(iframe).toHaveAttribute('src', `${VAULT_FORM_URL}?embedded=true`);
    expect(iframe.getAttribute('sandbox')).toContain('allow-forms');
    expect(screen.getByAltText('Spinner')).toBeInTheDocument();

    fireEvent.load(iframe);

    expect(screen.queryByAltText('Spinner')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open it in a new tab' })).toHaveAttribute(
      'href',
      VAULT_FORM_URL,
    );
    expect(captureAnalyticEventMock).toHaveBeenCalledTimes(1);
    expect(captureAnalyticEventMock).toHaveBeenCalledWith('vault_request_modal_viewed', {});
  });

  it.each([
    ['the close button', () => fireEvent.click(screen.getByRole('button', { name: 'Close' }))],
    ['Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
  ])('closes with %s and tracks the close once', (_, close) => {
    const handleClose = vi.fn();
    renderComponent(<VaultFormModal isOpen handleClose={handleClose} />);
    captureAnalyticEventMock.mockClear();

    close();

    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(captureAnalyticEventMock).toHaveBeenCalledTimes(1);
    expect(captureAnalyticEventMock).toHaveBeenCalledWith('vault_request_modal_closed', {});
  });
});
