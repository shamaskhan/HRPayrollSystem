import { apiClient } from '../../api/client';

// Mirrors HrPayroll.Application.Dtos.EmployeeDto exactly — keep these
// two in sync manually for now; generating this from the API's OpenAPI
// spec (Swashbuckle already exposes one) is a natural next step once
// the API surface stabilizes.
export interface EmployeeDto {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string | null;
  joinDate: string; // ISO date string
  departmentId: number | null;
  designationId: number | null;
  employmentStatus: 'Active' | 'OnLeave' | 'Suspended' | 'Terminated';
}

export interface CreateEmployeeDto {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email?: string;
  joinDate: string;
  departmentId?: number;
  designationId?: number;
  managerId?: number;
}

export const employeesApi = {
  list: () => apiClient.get<EmployeeDto[]>('/api/employees').then((r) => r.data),

  getById: (id: number) => apiClient.get<EmployeeDto>(`/api/employees/${id}`).then((r) => r.data),

  create: (dto: CreateEmployeeDto) =>
    apiClient.post<EmployeeDto>('/api/employees', dto).then((r) => r.data),
};
