import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import AddTeamForm from '../AddTeamForm';
import type { TeamFormData } from '../schema';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

const defaultValues: TeamFormData = {
  teamName: '',
  location: 'London',
  country: 'GB',
  isActive: true,
};

function renderForm() {
  const onSubmit = vi.fn<(data: TeamFormData) => void>();
  render(
    <TestWrapper>
      <AddTeamForm onSubmit={onSubmit} defaultValues={defaultValues} loading={false} />
    </TestWrapper>
  );
  return onSubmit;
}

describe('AddTeamForm', () => {
  it('blocks an invalid name and submits valid edited details', async () => {
    const user = userEvent.setup();
    const onSubmit = renderForm();
    const name = screen.getByLabelText(/FORMS\.LABELS\.TEAM_NAME/);
    const city = screen.getByLabelText(/FORMS\.LABELS\.CITY/);
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });

    await user.type(name, 'A');
    expect(submit).toBeDisabled();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(name, 'C');
    await user.clear(city);
    await user.type(city, 'Bristol');
    await user.click(screen.getByRole('switch'));
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      teamName: 'AC',
      location: 'Bristol',
      country: 'GB',
      isActive: false,
    });
  });

  it('resets edited fields to their defaults', async () => {
    const user = userEvent.setup();
    renderForm();
    const name = screen.getByLabelText(/FORMS\.LABELS\.TEAM_NAME/);
    const city = screen.getByLabelText(/FORMS\.LABELS\.CITY/);
    const active = screen.getByRole('switch');

    await user.type(name, 'United');
    await user.clear(city);
    await user.type(city, 'Bristol');
    await user.click(active);
    await user.click(screen.getByTestId('reset-icon'));

    expect(name).toHaveValue('');
    expect(city).toHaveValue('London');
    expect(active).toBeChecked();
    expect(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' })).toBeDisabled();
  });
});
