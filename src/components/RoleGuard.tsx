import { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

interface RoleGuardProps {
  allowedRoles: Role[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const { role } = useAuth();

  if (role && allowedRoles.includes(role)) {
    return children;
  }

  return fallback;
};
