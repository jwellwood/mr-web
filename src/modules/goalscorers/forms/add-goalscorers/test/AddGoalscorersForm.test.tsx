import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import AddGoalscorersForm from '../AddGoalscorersForm';
import { addGoalscorersInitialFormState } from '../schema';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

const playerOptions = [
  { value: 'player-1', label: 'Alice' },
  { value: 'player-2', label: 'Bob' },
];

function renderForm(onSubmit = vi.fn()) {
  render(
    <TestWrapper>
      <AddGoalscorersForm
        onSubmit={onSubmit}
        defaultValues={addGoalscorersInitialFormState}
        playerOptions={playerOptions}
        teamGoals={3}
        loading={false}
      />
    </TestWrapper>
  );
  return onSubmit;
}

describe('AddGoalscorersForm', () => {
  it('adds and removes goalscorer rows', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'BUTTONS.ADD_GOALSCORER' }));
    const players = screen.getAllByRole('combobox', { name: 'FORMS.LABELS.PLAYER' });
    expect(players).toHaveLength(2);

    const row = players[0].closest('.MuiGrid-container');
    const removeControl = row?.lastElementChild?.querySelector('span');
    if (!removeControl) throw new Error('Goalscorer remove control not found');
    await user.click(removeControl);

    expect(screen.getAllByRole('combobox', { name: 'FORMS.LABELS.PLAYER' })).toHaveLength(1);
  });

  it('restricts player and goal options and submits the assigned scorers', async () => {
    const user = userEvent.setup();
    const onSubmit = renderForm();
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
    expect(submit).toBeDisabled();

    await user.click(screen.getByRole('combobox', { name: 'FORMS.LABELS.PLAYER' }));
    await user.click(screen.getByRole('option', { name: 'Alice' }));
    await user.click(screen.getByRole('button', { name: 'BUTTONS.ADD_GOALSCORER' }));
    expect(submit).toBeDisabled();

    await user.click(screen.getAllByRole('combobox', { name: 'FORMS.LABELS.PLAYER' })[1]);
    const playerList = screen.getByRole('listbox');
    expect(within(playerList).queryByRole('option', { name: 'Alice' })).not.toBeInTheDocument();
    await user.click(within(playerList).getByRole('option', { name: 'Bob' }));

    await user.click(screen.getAllByRole('combobox', { name: 'FORMS.LABELS.GOALS' })[0]);
    const goalsList = screen.getByRole('listbox');
    expect(within(goalsList).queryByRole('option', { name: '3' })).not.toBeInTheDocument();
    await user.click(within(goalsList).getByRole('option', { name: '2' }));

    expect(screen.getByRole('button', { name: 'BUTTONS.ADD_GOALSCORER' })).toBeDisabled();
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      goalscorers: [
        { playerId: 'player-1', goals: 2 },
        { playerId: 'player-2', goals: 1 },
      ],
    });
  });
});
