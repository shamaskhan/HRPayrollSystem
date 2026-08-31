import { apiClient } from '../../api/client';

export type ExpenseClaimStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Reimbursed';

export interface ExpenseCategoryDto {
  id: number;
  name: string;
  monthlyLimit: number | null;
  isActive: boolean;
}

export interface ExpenseClaimLineDto {
  id: number;
  expenseCategoryId: number;
  expenseDate: string;
  amount: number;
  description: string | null;
}

export interface ExpenseClaimDto {
  id: number;
  employeeId: number;
  status: ExpenseClaimStatus;
  totalAmount: number;
  submittedAt: string;
  lines: ExpenseClaimLineDto[];
}

export interface DraftLine {
  expenseCategoryId: number;
  expenseDate: string;
  amount: number;
  description: string;
}

export const expensesApi = {
  listCategories: () => apiClient.get<ExpenseCategoryDto[]>('/api/expense-categories').then((r) => r.data),

  submit: (employeeId: number, lines: DraftLine[]) =>
    apiClient.post<ExpenseClaimDto>('/api/expense-claims', { employeeId, lines }).then((r) => r.data),

  action: (id: number, approve: boolean) => apiClient.post(`/api/expense-claims/${id}/action`, { approve }),

  myClaims: (employeeId: number) => apiClient.get<ExpenseClaimDto[]>(`/api/expense-claims/employee/${employeeId}`).then((r) => r.data),

  pending: () => apiClient.get<ExpenseClaimDto[]>('/api/expense-claims/pending').then((r) => r.data),
};
