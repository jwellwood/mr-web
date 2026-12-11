import { Route, Routes } from 'react-router-dom';
import { AUTH_ROLES } from '../../constants';
import * as AUTH from '../../modules/auth/router';
import * as HISTORY from '../../modules/awards/router';
import * as HOME from '../../modules/home/router';
import * as ORG from '../../modules/organization/router';
import * as PROFILE from '../../modules/profile/router';
import * as TEAM from '../../modules/team/router';
import * as TEAMSEASONS from '../../modules/teamseasons/router';
import NotFound from '../NotFound';
import RouteGuard from '../RouteGuard';
import { PLAYER_ROUTES, MATCH_ROUTES } from './';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path={HOME.HOME_PATHS.HOME} element={<HOME.HomePage />} />
      <Route path="*" element={<NotFound />} />

      {/* Auth Routes - only accessible when NOT logged in */}
      <Route
        path={AUTH.AUTH_PATHS.SIGN_IN}
        element={
          <RouteGuard authorization="none">
            <AUTH.SignIn />
          </RouteGuard>
        }
      />
      <Route
        path={AUTH.AUTH_PATHS.SIGN_UP}
        element={
          <RouteGuard authorization="none">
            <AUTH.SignUp />
          </RouteGuard>
        }
      />
      <Route
        path={AUTH.AUTH_PATHS.FORGOT}
        element={
          <RouteGuard authorization="none">
            <AUTH.ForgotPassword />
          </RouteGuard>
        }
      />
      <Route
        path={AUTH.AUTH_PATHS.RESET}
        element={
          <RouteGuard authorization="none">
            <AUTH.ResetPassword />
          </RouteGuard>
        }
      />
      <Route path={AUTH.AUTH_PATHS.VERIFY} element={<AUTH.ValidatedEmail />} />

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

        <Route path={ORG.ORG_PATHS.ORG_ADMIN}>
          <Route index element={<NotFound />} />
          {/* TODO - remove route */}
          <Route
            path={ORG.ORG_PATHS.ADMIN_TEAM}
            element={
              <RouteGuard authorization={AUTH_ROLES.ORG_ADMIN}>
                <ORG.AdminTeam />
              </RouteGuard>
            }
          />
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
            {/* TODO - make this a presentation modal - remove route */}
            <Route
              path={HISTORY.AWARD_PATHS.AWARD}
              element={
                <RouteGuard authorization={AUTH_ROLES.PUBLIC}>
                  <HISTORY.Award />
                </RouteGuard>
              }
            />
            {/* TODO - make this a formmodal - remove route */}
            <Route
              path={HISTORY.AWARD_PATHS.ADD_AWARD}
              element={
                <RouteGuard authorization={AUTH_ROLES.TEAM_ADMIN}>
                  <HISTORY.AddAward />
                </RouteGuard>
              }
            />
            {/* TODO - make this a formmodal - remove route */}
            <Route
              path={HISTORY.AWARD_PATHS.EDIT_AWARD}
              element={
                <RouteGuard authorization={AUTH_ROLES.TEAM_ADMIN}>
                  <HISTORY.EditAward />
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
