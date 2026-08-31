import { apiClient } from '../../api/client';

// Mirrors HrPayroll.Application.Dtos.PayrollRunDtos.cs
export interface PayrollRunLineDto {
  id: number;
  employeeId: number;
  grossPay: number;
  totalEarnings: number;
  totalDeductions: number;
  taxAmount: number;
  netPay: number;
  daysWorked: number;
  daysOnLeavePaid: number;
  daysOnLeaveUnpaid: number;
}

export type PayrollRunStatus = 'Draft' | 'Processing' | 'Approved' | 'Paid' | 'Cancelled';

export interface PayrollAnomalyDto {
  employeeId: number;
  anomalyType: string;
  description: string;
  currentValue: number;
  expectedValue: number | null;
}

export interface PayrollRunDto {
  id: number;
  payPeriodStart: string;
  payPeriodEnd: string;
  status: PayrollRunStatus;
  lines: PayrollRunLineDto[];
  anomalies: PayrollAnomalyDto[];
}

export const payrollApi = {
  process: (payPeriodStart: string, payPeriodEnd: string) =>
    apiClient.post<PayrollRunDto>('/api/payroll-runs', { payPeriodStart, payPeriodEnd }).then((r) => r.data),

  get: (id: number) => apiClient.get<PayrollRunDto>(`/api/payroll-runs/${id}`).then((r) => r.data),
};
