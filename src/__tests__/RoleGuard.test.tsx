
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { RoleGuard } from '../components/RoleGuard';
import * as AuthContextModule from '../context/AuthContext';

// Mock the AuthContext hook
vi.mock('../context/AuthContext', async () => {
  const actual = await vi.importActual('../context/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

describe('RoleGuard Component', () => {
  it('renders children if user has the allowed role', () => {
    (AuthContextModule.useAuth as ReturnType<typeof vi.fn>).mockReturnValue({
      role: 'Admin',
    });

    render(
      <RoleGuard allowedRoles={['Admin']}>
        <div>Protected Content</div>
      </RoleGuard>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('renders fallback (or nothing) if user does not have the allowed role', () => {
    (AuthContextModule.useAuth as ReturnType<typeof vi.fn>).mockReturnValue({
      role: 'Viewer',
    });

    render(
      <RoleGuard allowedRoles={['Admin', 'Accountant']} fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText('Access Denied')).toBeInTheDocument();
  });
});
