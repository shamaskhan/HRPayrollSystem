import { apiClient } from '../../api/client';

// Mirrors HrPayroll.Application.Dtos.LeaveDtos.cs
export interface LeaveTypeDto {
  id: number;
  name: string;
  annualEntitlementDays: number;
  isPaid: boolean;
  carryForwardAllowed: boolean;
}

export interface LeaveBalanceDto {
  leaveTypeId: number;
  leaveTypeName: string;
  year: number;
  entitledDays: number;
  carriedOverDays: number;
  usedDays: number;
  remainingDays: number;
}

export type LeaveRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface LeaveRequestDto {
  id: number;
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string | null;
  status: LeaveRequestStatus;
}

export const leaveApi = {
  listTypes: () => apiClient.get<LeaveTypeDto[]>('/api/leave-types').then((r) => r.data),

  getBalances: (employeeId: number, year: number) =>
    apiClient
      .get<LeaveBalanceDto[]>(`/api/leave-requests/employee/${employeeId}/balances`, { params: { year } })
      .then((r) => r.data),

  request: (dto: { employeeId: number; leaveTypeId: number; startDate: string; endDate: string; reason?: string }) =>
    apiClient.post<LeaveRequestDto>('/api/leave-requests', dto).then((r) => r.data),

  getPending: () => apiClient.get<LeaveRequestDto[]>('/api/leave-requests/pending').then((r) => r.data),

  action: (requestId: number, approve: boolean) =>
    apiClient.post<LeaveRequestDto>(`/api/leave-requests/${requestId}/action`, { approve }).then((r) => r.data),
};
