import { Route, Routes } from 'react-router-dom';
import { AUTH_ROLES } from '../../constants';
import * as HOME from '../../modules/home/router';
import * as ORG from '../../modules/organization/router';
import * as PROFILE from '../../modules/profile/router';
import * as TEAM from '../../modules/team/router';
import * as TEAMSEASONS from '../../modules/teamseasons/router';
import NotFound from '../NotFound';
import RouteGuard from '../RouteGuard';
import { PLAYER_ROUTES, MATCH_ROUTES, AUTH_ROUTES } from './';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path={HOME.HOME_PATHS.HOME} element={<HOME.HomePage />} />
      <Route path="*" element={<NotFound />} />
      {AUTH_ROUTES()}
      {/* Profile Routes - User only */}
      <Route path={PROFILE.PROFILE_PATHS.PROFILE}>
        <Route
          index={true}
          element={
            <RouteGuard authorization={AUTH_ROLES.USER}>
              <PROFILE.Profile />
            </RouteGuard>
          }
        />
      </Route>

      {/* Organization Routes - ORG_ADMIN only for forms */}
      <Route path={ORG.ORG_PATHS.ORG}>
        <Route
          index={true}
          element={
            <RouteGuard authorization={AUTH_ROLES.PUBLIC}>
              <ORG.Org />
            </RouteGuard>
          }
        />

        <Route path={ORG.ORG_PATHS.ORG_SEASON}>
          <Route
            index={true}
            element={
              <RouteGuard authorization={AUTH_ROLES.PUBLIC}>
                <ORG.OrgSeason />
              </RouteGuard>
            }
          />

          <Route path={ORG.ORG_PATHS.RESULT}>
            <Route
              index={true}
              element={
                <RouteGuard authorization={AUTH_ROLES.PUBLIC}>
                  <ORG.Result />
                </RouteGuard>
              }
            />
          </Route>
        </Route>

        {/* Team Routes - TEAM_ADMIN only for forms */}
        <Route path={TEAM.TEAM_PATHS.TEAM}>
          <Route
            index={true}
            element={
              <RouteGuard authorization={AUTH_ROLES.PUBLIC}>
                <TEAM.Team />
              </RouteGuard>
            }
          />
          <Route path={TEAM.TEAM_PATHS.SEASON}>
            <Route
              index={true}
              element={
                <RouteGuard authorization={AUTH_ROLES.PUBLIC}>
                  <TEAMSEASONS.Season />
                </RouteGuard>
              }
            />
            {PLAYER_ROUTES()}
            {MATCH_ROUTES()}
          </Route>
          {PLAYER_ROUTES()}
          {MATCH_ROUTES()}
        </Route>
      </Route>
    </Routes>
  );
}
