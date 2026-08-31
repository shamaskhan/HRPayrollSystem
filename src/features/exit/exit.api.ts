import { apiClient } from '../../api/client';

export type ExitRequestStatus = 'Pending' | 'Approved' | 'Completed' | 'Cancelled';

export interface ChecklistItemDto {
  id: number;
  taskName: string;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface ExitRequestDto {
  id: number;
  employeeId: number;
  resignationDate: string;
  lastWorkingDate: string;
  reason: string | null;
  status: ExitRequestStatus;
  checklistItems: ChecklistItemDto[];
}

export interface FinalSettlementDto {
  id: number;
  netSettlementAmount: number;
}

export const exitApi = {
  create: (employeeId: number, resignationDate: string, lastWorkingDate: string, reason?: string) =>
    apiClient.post<ExitRequestDto>('/api/exit/requests', { employeeId, resignationDate, lastWorkingDate, reason }).then((r) => r.data),

  getAll: () => apiClient.get<ExitRequestDto[]>('/api/exit/requests').then((r) => r.data),

  getOne: (id: number) => apiClient.get<ExitRequestDto>(`/api/exit/requests/${id}`).then((r) => r.data),

  approve: (id: number) => apiClient.post(`/api/exit/requests/${id}/approve`),

  completeChecklistItem: (id: number, itemId: number) =>
    apiClient.post(`/api/exit/requests/${id}/checklist/${itemId}/complete`),

  settle: (id: number, lastSalaryAmount: number, leaveEncashmentAmount: number, gratuityAmount: number, deductionsAmount: number) =>
    apiClient
      .post<FinalSettlementDto>(`/api/exit/requests/${id}/settle`, {
        lastSalaryAmount, leaveEncashmentAmount, gratuityAmount, deductionsAmount,
      })
      .then((r) => r.data),
};
