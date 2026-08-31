import { createContext, useContext, useState, type ReactNode } from 'react';
import { apiClient } from '../../api/client';

interface AuthUser {
  role: 'Employee' | 'Manager' | 'HRAdmin' | 'PayrollAdmin' | 'SuperAdmin';
  employeeId: number;
}

interface AuthContextValue {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  selectedCompanyId: number | null;
  setSelectedCompanyId: (companyId: number) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadStoredUser(): AuthUser | null {
  const raw = localStorage.getItem('authUser');
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}

function loadStoredCompanyId(): number | null {
  const raw = localStorage.getItem('selectedCompanyId');
  return raw ? Number(raw) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadStoredUser());
  const [selectedCompanyId, setSelectedCompanyIdState] = useState<number | null>(loadStoredCompanyId());
  const isAuthenticated = !!localStorage.getItem('accessToken') && !!user;

  function setSelectedCompanyId(companyId: number) {
    localStorage.setItem('selectedCompanyId', String(companyId));
    setSelectedCompanyIdState(companyId);
  }

  async function login(email: string, password: string) {
    // Matches HrPayroll.Application.Dtos.LoginResponse exactly:
    // (AccessToken, Role, EmployeeId).
    const { data } = await apiClient.post<{ accessToken: string; role: AuthUser['role']; employeeId: number }>(
      '/api/auth/login',
      { email, password },
    );
    localStorage.setItem('accessToken', data.accessToken);
    const authUser: AuthUser = { role: data.role, employeeId: data.employeeId };
    localStorage.setItem('authUser', JSON.stringify(authUser));
    setUser(authUser);
  }

  function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('authUser');
    localStorage.removeItem('selectedCompanyId');
    setUser(null);
    setSelectedCompanyIdState(null);
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, login, logout, selectedCompanyId, setSelectedCompanyId }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
