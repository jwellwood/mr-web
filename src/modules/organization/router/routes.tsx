import { lazy } from 'react';

export const Org = lazy(() => import('../main'));
export const OrgSeason = lazy(() => import('../../seasons/containers/OrgSeason'));
export const Result = lazy(() => import('../../result/containers/Result'));
