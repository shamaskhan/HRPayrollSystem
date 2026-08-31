import { apiClient } from '../../api/client';

// Mirrors HrPayroll.Application.Dtos.AttendanceDtos.cs
export type AttendanceStatus = 'Present' | 'Absent' | 'HalfDay' | 'OnLeave' | 'Holiday';

export interface AttendanceRecordDto {
  id: number;
  employeeId: number;
  attendanceDate: string;
  clockIn: string | null;
  clockOut: string | null;
  hoursWorked: number | null;
  status: AttendanceStatus;
}

export const attendanceApi = {
  clockIn: (employeeId: number) =>
    apiClient.post<AttendanceRecordDto>('/api/attendance/clock-in', { employeeId }).then((r) => r.data),

  clockOut: (employeeId: number) =>
    apiClient.post<AttendanceRecordDto>('/api/attendance/clock-out', { employeeId }).then((r) => r.data),

  mark: (employeeId: number, attendanceDate: string, status: AttendanceStatus) =>
    apiClient
      .post<AttendanceRecordDto>('/api/attendance/mark', { employeeId, attendanceDate, status })
      .then((r) => r.data),

  getRange: (employeeId: number, start: string, end: string) =>
    apiClient
      .get<AttendanceRecordDto[]>(`/api/attendance/employee/${employeeId}`, { params: { start, end } })
      .then((r) => r.data),
};
