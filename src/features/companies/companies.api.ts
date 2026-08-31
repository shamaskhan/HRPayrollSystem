import { apiClient } from '../../api/client';

// Mirrors HrPayroll.Application.Dtos.CompanyDto
export interface Company {
  id: number;
  name: string;
  country: string;
  defaultCurrency: string;
}

export const companiesApi = {
  list: () => apiClient.get<Company[]>('/api/companies').then((r) => r.data),
};
