import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { useOrgSetupChecklist } from '../../hooks/useOrgSetupChecklist';
import OrgSetupChecklist from '../OrgSetupCheckList';

vi.mock('../../hooks/useOrgSetupChecklist', () => ({ useOrgSetupChecklist: vi.fn() }));

afterEach(() => {
  cleanup();
  localStorage.removeItem('org_setup_checklist_dismissed');
});

describe('OrgSetupChecklist', () => {
  it('waits for checklist data and persists dismissal using the existing key', async () => {
    const user = userEvent.setup();
    const result = {
      steps: [{ label: 'Add a competition', secondary: '1 added', done: true }],
      loading: true,
      error: undefined,
    };
    vi.mocked(useOrgSetupChecklist).mockReturnValue(result);
    const { rerender } = render(
      <TestWrapper>
        <OrgSetupChecklist />
      </TestWrapper>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    vi.mocked(useOrgSetupChecklist).mockReturnValue({ ...result, loading: false });
    rerender(
      <TestWrapper>
        <OrgSetupChecklist />
      </TestWrapper>
    );
    expect(screen.getByText('Add a competition')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(localStorage.getItem('org_setup_checklist_dismissed')).toBe('true');
  });

  it('shows query errors unless the checklist was dismissed', () => {
    vi.mocked(useOrgSetupChecklist).mockReturnValue({
      steps: [],
      loading: false,
      error: new Error('Checklist unavailable'),
    });
    const { rerender } = render(
      <TestWrapper>
        <OrgSetupChecklist />
      </TestWrapper>
    );
    expect(screen.getByText('Checklist unavailable')).toBeInTheDocument();

    localStorage.setItem('org_setup_checklist_dismissed', 'true');
    rerender(
      <TestWrapper>
        <OrgSetupChecklist />
      </TestWrapper>
    );
    expect(screen.queryByText('Checklist unavailable')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
