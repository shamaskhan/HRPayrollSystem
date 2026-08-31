import { apiClient } from '../../api/client';

export interface HeadcountByDepartmentDto {
  departmentId: number | null;
  departmentName: string;
  count: number;
}

export interface TurnoverReportDto {
  hires: number;
  exits: number;
  headcountAtStart: number;
  headcountAtEnd: number;
  turnoverRatePercent: number;
}

export interface PayrollCostTrendPointDto {
  payPeriodStart: string;
  payPeriodEnd: string;
  totalGross: number;
  totalNet: number;
  employeeCount: number;
}

export interface LeaveUtilizationDto {
  leaveTypeId: number;
  leaveTypeName: string;
  avgEntitledDays: number;
  avgUsedDays: number;
  utilizationPercent: number;
}

export interface NlQueryResponseDto {
  answer: string;
  reportUsed: string | null;
  rawDataJson: string | null;
}

export const reportsApi = {
  headcountByDepartment: () =>
    apiClient.get<HeadcountByDepartmentDto[]>('/api/reports/headcount-by-department').then((r) => r.data),

  turnover: (start: string, end: string) =>
    apiClient.get<TurnoverReportDto>('/api/reports/turnover', { params: { start, end } }).then((r) => r.data),

  payrollCostTrend: (lastNRuns = 12) =>
    apiClient.get<PayrollCostTrendPointDto[]>('/api/reports/payroll-cost-trend', { params: { lastNRuns } }).then((r) => r.data),

  leaveUtilization: (year: number) =>
    apiClient.get<LeaveUtilizationDto[]>('/api/reports/leave-utilization', { params: { year } }).then((r) => r.data),

  ask: (question: string) =>
    apiClient.post<NlQueryResponseDto>('/api/reports/ask', { question }).then((r) => r.data),
};
