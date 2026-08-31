import { apiClient } from '../../api/client';

// Mirrors HrPayroll.Application.Dtos.PayslipDtos.cs
export interface EssPayslipSummaryDto {
  payrollRunLineId: number;
  payPeriodStart: string;
  payPeriodEnd: string;
  netPay: number;
  fileUrl: string | null;
}

export const payslipsApi = {
  generate: (payrollRunLineId: number, periodStart: string, periodEnd: string) =>
    apiClient
      .post('/api/payslips/generate', null, { params: { payrollRunLineId, periodStart, periodEnd } })
      .then((r) => r.data),

  myPayslips: (employeeId: number) =>
    apiClient.get<EssPayslipSummaryDto[]>(`/api/payslips/employee/${employeeId}/my`).then((r) => r.data),
};
