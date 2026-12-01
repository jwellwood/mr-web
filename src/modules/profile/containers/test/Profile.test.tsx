import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Profile from '../Profile';
import { profileQuery, renderProfileComponent } from './profileTestUtils';

vi.unmock('@apollo/client/react');

vi.mock('../../components/ProfileView', () => ({
  default: ({ data }: { data?: { user: { username: string } } }) => (
    <div data-testid="profile-view">{data?.user.username}</div>
  ),
}));
vi.mock('../ProfileOrganization', () => ({
  default: () => <div data-testid="profile-organizations" />,
}));
vi.mock('../ProfileTeams', () => ({ default: () => <div data-testid="profile-teams" /> }));

describe('Profile', () => {
  it('renders the profile data alongside organizations and teams', async () => {
    renderProfileComponent(<Profile />, { mocks: [profileQuery] });

    expect(await screen.findByText('jdoe')).toBeInTheDocument();
    expect(screen.getByTestId('profile-view')).toHaveTextContent('jdoe');
    expect(screen.getByTestId('profile-organizations')).toBeInTheDocument();
    expect(screen.getByTestId('profile-teams')).toBeInTheDocument();
  });
});
