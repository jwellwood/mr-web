import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import EditTeamForm from '../EditTeamForm';
import type { EditTeamFormData } from '../schema';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

const defaultValues: EditTeamFormData = {
  teamName: 'United',
  yearFounded: new Date('2000-01-01T00:00:00.000Z'),
  location: 'London',
  country: 'GB',
  stadiumName: 'Old Ground',
  stadiumLocation: 'Main Street',
  stadiumCapacity: '10000',
  stadiumSurface: 'Grass',
  homeShirt: '#ffffff',
  homeShorts: '#ffffff',
  homeSocks: '#ffffff',
  awayShirt: '#000000',
  awayShorts: '#000000',
  awaySocks: '#000000',
  kitsBackground: '#808080',
  isActive: true,
};

function renderForm() {
  const onSubmit = vi.fn<(data: EditTeamFormData) => void>();
  render(
    <TestWrapper>
      <EditTeamForm onSubmit={onSubmit} defaultValues={defaultValues} loading={false} />
    </TestWrapper>
  );
  return onSubmit;
}

describe('EditTeamForm', () => {
  it('rejects an overlong capacity and submits valid edits', async () => {
    const user = userEvent.setup();
    const onSubmit = renderForm();
    const stadium = screen.getByLabelText(/FORMS\.LABELS\.STADIUM\.NAME/);
    const capacity = screen.getByLabelText(/FORMS\.LABELS\.STADIUM\.CAPACITY/);
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });

    expect(submit).toBeDisabled();
    await user.clear(stadium);
    await user.type(stadium, 'New Ground');
    await user.clear(capacity);
    await user.type(capacity, '100000');
    await waitFor(() => expect(submit).toBeDisabled());
    expect(onSubmit).not.toHaveBeenCalled();

    await user.clear(capacity);
    await user.type(capacity, '20000');
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      ...defaultValues,
      stadiumName: 'New Ground',
      stadiumCapacity: '20000',
    });
  });

  it('restores edited details when reset', async () => {
    const user = userEvent.setup();
    renderForm();
    const name = screen.getByLabelText(/FORMS\.LABELS\.TEAM_NAME/);
    const capacity = screen.getByLabelText(/FORMS\.LABELS\.STADIUM\.CAPACITY/);
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });

    await user.clear(name);
    await user.type(name, 'City');
    await user.clear(capacity);
    await user.type(capacity, '30000');
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(screen.getByTestId('reset-icon'));

    expect(name).toHaveValue('United');
    expect(capacity).toHaveValue('10000');
    expect(submit).toBeDisabled();
  });
});
