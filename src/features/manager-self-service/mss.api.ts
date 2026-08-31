import { apiClient } from '../../api/client';

export interface TeamMemberDto {
  employeeId: number;
  fullName: string;
  employeeCode: string;
  status: string;
}

export interface TeamPendingLeaveDto {
  id: number;
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string | null;
  status: string;
}

export interface TeamAttendanceTodayDto {
  employeeId: number;
  fullName: string;
  status: string | null;
  clockIn: string | null;
}

export const mssApi = {
  team: (managerId: number) => apiClient.get<TeamMemberDto[]>(`/api/manager-self-service/team/${managerId}`).then((r) => r.data),

  pendingLeave: (managerId: number) =>
    apiClient.get<TeamPendingLeaveDto[]>(`/api/manager-self-service/team/${managerId}/leave/pending`).then((r) => r.data),

  attendanceToday: (managerId: number) =>
    apiClient.get<TeamAttendanceTodayDto[]>(`/api/manager-self-service/team/${managerId}/attendance/today`).then((r) => r.data),
};
