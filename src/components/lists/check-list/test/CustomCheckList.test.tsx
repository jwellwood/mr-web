import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import CustomCheckList from '../CustomCheckList';

const steps = [
  { label: 'Add a season', secondary: '1 added', done: true },
  { label: 'Add players', secondary: '0 added', done: false },
];

afterEach(() => {
  cleanup();
  localStorage.removeItem('team_setup_checklist_dismissed');
  localStorage.removeItem('org_setup_checklist_dismissed');
});

describe.each(['team_setup_checklist_dismissed', 'org_setup_checklist_dismissed'])(
  'modal checklist with %s',
  dismissedKey => {
    it('waits for loading and closes without dismissing incomplete steps', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <TestWrapper>
          <CustomCheckList
            title="Setup"
            steps={steps}
            loading
            dismissedKey={dismissedKey}
            presentation="modal"
          />
        </TestWrapper>
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      rerender(
        <TestWrapper>
          <CustomCheckList
            title="Setup"
            steps={steps}
            loading={false}
            dismissedKey={dismissedKey}
            presentation="modal"
          />
        </TestWrapper>
      );
      expect(screen.getByRole('dialog', { name: 'Setup' })).toBeInTheDocument();
      expect(screen.getByText('Add a season')).toBeInTheDocument();
      expect(screen.getByText('0 added')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /close/i }));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(localStorage.getItem(dismissedKey)).toBeNull();
      rerender(
        <TestWrapper>
          <CustomCheckList
            title="Setup"
            steps={steps.map(step => ({ ...step, done: true }))}
            loading={false}
            dismissedKey={dismissedKey}
            presentation="modal"
          />
        </TestWrapper>
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it.each([false, true])('persists dismissal when all steps complete is %s', async allDone => {
      const user = userEvent.setup();
      const checklistSteps = allDone ? steps.map(step => ({ ...step, done: true })) : steps;
      const checklist = (
        <TestWrapper>
          <CustomCheckList
            title="Setup"
            steps={checklistSteps}
            loading={false}
            dismissedKey={dismissedKey}
            presentation="modal"
          />
        </TestWrapper>
      );
      const { unmount } = render(checklist);
      await user.click(screen.getByRole('button', { name: /dismiss/i }));
      expect(localStorage.getItem(dismissedKey)).toBe('true');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      unmount();
      render(checklist);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  }
);

it('keeps the default accordion presentation', async () => {
  const user = userEvent.setup();
  render(
    <TestWrapper>
      <CustomCheckList
        title="Setup"
        steps={steps}
        loading={false}
        dismissedKey="team_setup_checklist_dismissed"
      />
    </TestWrapper>
  );
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.click(screen.getByText('Setup'));
  expect(screen.getByText('Add a season')).toBeVisible();
});
