import { Route } from 'react-router-dom';
import { AUTH_ROLES } from '../../constants';
import * as MATCH from '../../modules/matches/router';
import RouteGuard from '../RouteGuard';

export const MATCH_ROUTES = () => (
  <>
    <Route path={MATCH.MATCH_PATHS.MATCH}>
      <Route
        index={true}
        element={
          <RouteGuard authorization={AUTH_ROLES.PUBLIC}>
            <MATCH.Match />
          </RouteGuard>
        }
      />
    </Route>
  </>
);
