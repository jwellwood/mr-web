import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCustomParams } from '../../../../hooks/useCustomParams';
import { FETCH_TEAM_ADMIN_VIEW } from '../../graphql';
import AdminTeam from '../AdminTeam';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../../hooks/useCustomParams', () => ({
  useCustomParams: vi.fn(),
}));

vi.mock('../../../../components', () => ({
  DataError: ({ error }: { error?: { message?: string } }) => (
    <div>DataError:{error?.message || 'unknown'}</div>
  ),
  PageHeader: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  ),
}));

vi.mock('../../../../components/loaders', () => ({
  Spinner: () => <div>Spinner</div>,
}));

vi.mock('../../components/TeamAdminView', () => ({
  default: ({
    data,
    loading,
    error,
    teamId,
  }: {
    data?: { team?: { teamName?: string } };
    loading: boolean;
    error?: { message: string };
    teamId: string;
  }) =>
    loading ? (
      <div>Spinner</div>
    ) : error ? (
      <div>DataError:{error.message}</div>
    ) : (
      <div>
        TeamAdminView:{data?.team?.teamName}:{teamId}
      </div>
    ),
}));

const mockedUseCustomParams = vi.mocked(useCustomParams);

describe('AdminTeam GraphQL integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseCustomParams.mockReturnValue({ teamId: 'team-1', orgId: 'org-1' } as never);
  });

  it('loads the selected team only after its opener is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [
      {
        request: {
          query: FETCH_TEAM_ADMIN_VIEW,
          variables: { teamId: 'team-2' },
        },
        result: {
          data: {
            team: {
              teamName: 'Rovers',
              teamAdminAccessCode: 'abc123',
              adminUsers: [],
            },
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AdminTeam teamId="team-2" opener={<button>Rovers</button>} />
      </MockedProvider>
    );

    expect(screen.queryByText('Spinner')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Rovers' }));
    expect(await screen.findByText('TeamAdminView:Rovers:team-2')).toBeInTheDocument();
  });

  it('renders DataError when GraphQL query fails', async () => {
    const user = userEvent.setup();
    const mocks = [
      {
        request: {
          query: FETCH_TEAM_ADMIN_VIEW,
          variables: { teamId: 'team-1' },
        },
        error: new Error('boom'),
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AdminTeam />
      </MockedProvider>
    );

    await user.click(screen.getByRole('button', { name: 'HEADERS.ADMIN_USERS' }));
    expect(await screen.findByText('DataError:boom')).toBeInTheDocument();
  });
});
