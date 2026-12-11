import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../../../hooks';
import Org from '../Org';

vi.mock('@apollo/client/react', () => ({
  useQuery: () => ({ data: undefined, error: undefined, loading: false }),
}));

vi.mock('../../../../hooks', () => ({
  useAuth: vi.fn(),
  useCustomParams: () => ({ orgId: 'org-1' }),
}));

vi.mock('../../../../components', () => ({
  DataError: () => <div>Error</div>,
  ModuleHeader: () => <div>Organization</div>,
}));

vi.mock('../EditOrg', () => ({ default: () => <button>Edit organization</button> }));
vi.mock('../UpdateOrgBadge', () => ({ default: () => <button>Update badge</button> }));
vi.mock('../../components/OrgSetupCheckList', () => ({
  default: () => <div>Setup checklist</div>,
}));
vi.mock('../../../admin/containers/OrgAdmin', () => ({
  default: () => <button>Admin users</button>,
}));

describe('Org admin controls', () => {
  it('shows the checklist above the controls for organization admins', () => {
    vi.mocked(useAuth).mockReturnValue({ isOrgAuth: true } as ReturnType<typeof useAuth>);
    render(<Org />);

    const checklist = screen.getByText('Setup checklist');
    const edit = screen.getByRole('button', { name: 'Edit organization' });
    expect(checklist.compareDocumentPosition(edit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Update badge' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Admin users' })).toBeInTheDocument();
  });

  it('does not render admin controls for other users', () => {
    vi.mocked(useAuth).mockReturnValue({ isOrgAuth: false } as ReturnType<typeof useAuth>);
    render(<Org />);

    expect(screen.getByText('Organization')).toBeInTheDocument();
    expect(screen.queryByText('Setup checklist')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Admin users' })).not.toBeInTheDocument();
  });
});
