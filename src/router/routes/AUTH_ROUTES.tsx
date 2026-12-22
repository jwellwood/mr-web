import { Route } from 'react-router-dom';
import { AUTH_ROLES } from '../../constants';
import * as AUTH from '../../modules/auth/router';
import RouteGuard from '../RouteGuard';

/* Auth Routes - only accessible when NOT logged in */

export const AUTH_ROUTES = () => (
  <>
    <Route
      path={AUTH.AUTH_PATHS.SIGN_IN}
      element={
        <RouteGuard authorization={AUTH_ROLES.NONE}>
          <AUTH.SignIn />
        </RouteGuard>
      }
    />
    <Route
      path={AUTH.AUTH_PATHS.SIGN_UP}
      element={
        <RouteGuard authorization={AUTH_ROLES.NONE}>
          <AUTH.SignUp />
        </RouteGuard>
      }
    />
    <Route
      path={AUTH.AUTH_PATHS.FORGOT}
      element={
        <RouteGuard authorization={AUTH_ROLES.NONE}>
          <AUTH.ForgotPassword />
        </RouteGuard>
      }
    />
    <Route
      path={AUTH.AUTH_PATHS.RESET}
      element={
        <RouteGuard authorization={AUTH_ROLES.NONE}>
          <AUTH.ResetPassword />
        </RouteGuard>
      }
    />
    <Route path={AUTH.AUTH_PATHS.VERIFY} element={<AUTH.ValidatedEmail />} />
  </>
);
