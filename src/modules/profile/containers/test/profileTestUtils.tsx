import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { Suspense, type ComponentProps, type ReactElement } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AUTH_ROLES } from '../../../../constants';
import i18n from '../../../../i18n/react-i18n';
import { alertsReducer, authReducer, setAuth } from '../../../../store';
import { theme } from '../../../../theme';
import { FETCH_USER } from '../../graphql';

export const profileUser = {
  _id: 'user-1',
  isVerified: true,
  username: 'jdoe',
  email: 'jdoe@example.com',
  roles: [AUTH_ROLES.USER],
  dateOfBirth: '1990-06-15T00:00:00.000Z',
  nationality: 'GB',
  image: { url: 'https://example.com/profile.png', public_id: 'image-1' },
  teamIds: [],
  orgIds: [],
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2021-06-01T00:00:00.000Z',
};

export const profileQuery = {
  request: { query: FETCH_USER },
  result: { data: { user: profileUser } },
};

export function renderProfileComponent(
  component: ReactElement,
  {
    mocks = [],
    authenticated = true,
  }: { mocks?: ComponentProps<typeof MockedProvider>['mocks']; authenticated?: boolean } = {}
) {
  const store = configureStore({ reducer: { authReducer, alertsReducer } });
  if (authenticated) store.dispatch(setAuth({ roles: [AUTH_ROLES.USER] }));

  render(
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider theme={theme}>
          <MockedProvider mocks={mocks}>
            <MemoryRouter initialEntries={['/profile']}>
              <Suspense fallback={<div>Loading profile</div>}>{component}</Suspense>
              <Routes>
                <Route path="/profile" element={<div data-testid="location">/profile</div>} />
              </Routes>
            </MemoryRouter>
          </MockedProvider>
        </ThemeProvider>
      </I18nextProvider>
    </Provider>
  );
  return store;
}
