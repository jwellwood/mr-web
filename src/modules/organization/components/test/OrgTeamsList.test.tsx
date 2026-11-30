import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { T_FETCH_ORG_TEAMS } from '../../graphql';
import OrgTeamsList from '../OrgTeamsList';

vi.mock('../../../../components/tabs', () => ({
  CustomTabs: ({ tabs }: { tabs: { component: ReactNode }[] }) => (
    <>
      {tabs.map((tab, index) => (
        <div key={index}>{tab.component}</div>
      ))}
    </>
  ),
}));

vi.mock('../../../admin/containers/AdminTeam', () => ({
  default: ({ teamId, opener }: { teamId: string; opener: ReactNode }) => (
    <span data-testid={`admin-team-${teamId}`}>{opener}</span>
  ),
}));

const teams: T_FETCH_ORG_TEAMS['teams'] = [
  {
    _id: 'active-team',
    teamName: 'Active Team',
    isActive: true,
    teamBadge: null,
    homeShirt: 'red',
    awayShirt: 'blue',
  },
  {
    _id: 'inactive-team',
    teamName: 'Inactive Team',
    isActive: false,
    teamBadge: null,
    homeShirt: 'red',
    awayShirt: 'blue',
  },
];

function renderList(isAdminView = false) {
  return render(
    <TestWrapper>
      <MemoryRouter>
        <OrgTeamsList teams={teams} isAdminView={isAdminView} />
      </MemoryRouter>
    </TestWrapper>
  );
}

describe('OrgTeamsList', () => {
  it('keeps links to team pages in the public view', () => {
    renderList();

    expect(screen.getByRole('link', { name: /^active team$/i })).toHaveAttribute(
      'href',
      '/team/active-team'
    );
    expect(screen.getByRole('link', { name: /^inactive team$/i })).toHaveAttribute(
      'href',
      '/team/inactive-team'
    );
    expect(screen.queryByTestId('admin-team-active-team')).not.toBeInTheDocument();
  });

  it('uses each team name as its admin modal opener', () => {
    renderList(true);

    expect(
      within(screen.getByTestId('admin-team-active-team')).getByRole('button')
    ).toHaveTextContent('Active Team');
    expect(
      within(screen.getByTestId('admin-team-inactive-team')).getByRole('button')
    ).toHaveTextContent('Inactive Team');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
