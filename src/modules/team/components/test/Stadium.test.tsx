import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { makeTeam } from '../../test/teamFixtures';
import Stadium from '../Stadium';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

describe('Stadium', () => {
  it('links to the encoded stadium address in a new tab', () => {
    const team = makeTeam({ stadiumLocation: 'A & B #2, London' });
    render(
      <TestWrapper>
        <Stadium team={team} loading={false} />
      </TestWrapper>
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=A%20%26%20B%20%232%2C%20London'
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('Ground')).toBeInTheDocument();
  });

  it('shows placeholders and no map link when stadium details are missing', () => {
    const team = makeTeam({
      stadiumLocation: null,
      stadiumCapacity: null,
      stadiumSurface: null,
    });
    render(
      <TestWrapper>
        <Stadium team={team} loading={false} />
      </TestWrapper>
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getAllByText('-')).toHaveLength(2);
  });
});
