import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { removeTeamBadge, uploadTeamBadge } from '../../../../services/images';
import { alertsReducer } from '../../../../store';
import { theme } from '../../../../theme';
import { EDIT_TEAM_BADGE, FETCH_TEAM } from '../../graphql';
import { makeTeam } from '../../test/teamFixtures';
import EditTeamBadge from '../EditTeamBadge';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

vi.mock('../../../../services/images', async importOriginal => {
  const actual = await importOriginal<typeof import('../../../../services/images')>();
  return { ...actual, uploadTeamBadge: vi.fn(), removeTeamBadge: vi.fn() };
});

const team = makeTeam({
  teamBadge: { public_id: 'badge-1', url: 'https://example.com/old.png' },
});
const teamMock = {
  request: { query: FETCH_TEAM, variables: { teamId: 'team-1' } },
  result: { data: { team } },
  delay: 50,
  maxUsageCount: 2,
};

function badgeMutationMock(publicId: string, url: string) {
  return {
    request: {
      query: EDIT_TEAM_BADGE,
      variables: { teamId: 'team-1', public_id: publicId, url },
    },
    result: {
      data: {
        EDIT_TEAM_BADGE: {
          _id: 'team-1',
          teamBadge: { public_id: publicId, url },
        },
      },
    },
  };
}

function renderBadge(mocks: ComponentProps<typeof MockedProvider>['mocks']) {
  const store = configureStore({ reducer: { alertsReducer } });
  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={mocks}>
          <MemoryRouter initialEntries={['/org/org-1/team/team-1']}>
            <Routes>
              <Route path="/org/:orgId/team/:teamId" element={<EditTeamBadge />} />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
  return store;
}

async function openBadge(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'PAGES.EDIT_TEAM_BADGE' }));
  expect(screen.getByRole('progressbar')).toBeInTheDocument();
  await screen.findByRole('button', { name: 'BUTTONS.CHOOSE_FILE' });
  expect(screen.getByRole('button', { name: 'BUTTONS.DEFAULT' })).toBeInTheDocument();
}

async function submitFile(user: ReturnType<typeof userEvent.setup>, file: File) {
  const input = document.querySelector('input[name="imageFile"]');
  if (!(input instanceof HTMLInputElement)) throw new Error('Badge file input not found');
  await user.upload(input, file);
  await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
}

async function confirmRemoval(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'FORMS.IMAGE.REMOVE.BUTTON' }));
  await user.click(screen.getByRole('button', { name: 'BUTTONS.CONFIRM' }));
}

beforeEach(() => {
  vi.mocked(uploadTeamBadge).mockReset();
  vi.mocked(removeTeamBadge).mockReset();
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = vi.fn(() => 'blob:badge');
    }
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('EditTeamBadge', () => {
  it('uploads the selected badge and closes after the mutation and refetch succeed', async () => {
    const user = userEvent.setup();
    const file = new File(['badge'], 'badge.png', { type: 'image/png' });
    vi.mocked(uploadTeamBadge).mockResolvedValue({
      public_id: 'badge-new',
      url: 'https://example.com/new.png',
    });
    const store = renderBadge([
      teamMock,
      badgeMutationMock('badge-new', 'https://example.com/new.png'),
    ]);

    await openBadge(user);
    await submitFile(user, file);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(uploadTeamBadge).toHaveBeenCalledOnce();
    expect(vi.mocked(uploadTeamBadge).mock.calls[0][0].get('file')).toBe(file);
    expect(store.getState().alertsReducer).toEqual({
      text: 'UPLOAD_IMAGE.SUCCESS',
      type: 'success',
    });
  });

  it('keeps the modal open when upload fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(uploadTeamBadge).mockRejectedValue(new Error('Upload failed'));
    const store = renderBadge([teamMock]);

    await openBadge(user);
    await submitFile(user, new File(['badge'], 'badge.png', { type: 'image/png' }));

    await waitFor(() =>
      expect(store.getState().alertsReducer).toEqual({ text: 'Upload failed', type: 'error' })
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('removes the current badge and closes after success', async () => {
    const user = userEvent.setup();
    vi.mocked(removeTeamBadge).mockResolvedValue(undefined);
    const store = renderBadge([teamMock, badgeMutationMock('0', 'default')]);

    await openBadge(user);
    await confirmRemoval(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(removeTeamBadge).toHaveBeenCalledWith('badge-1');
    expect(store.getState().alertsReducer).toEqual({
      text: 'UPLOAD_IMAGE.REMOVE_SUCCESS',
      type: 'success',
    });
  });

  it('keeps the modal open when badge removal fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(removeTeamBadge).mockRejectedValue(new Error('Removal failed'));
    const store = renderBadge([teamMock]);

    await openBadge(user);
    await confirmRemoval(user);

    await waitFor(() =>
      expect(store.getState().alertsReducer).toEqual({ text: 'Removal failed', type: 'error' })
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
