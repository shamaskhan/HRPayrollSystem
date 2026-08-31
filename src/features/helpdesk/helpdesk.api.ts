import { apiClient } from '../../api/client';

export type TicketStatus = 'Open' | 'InProgress' | 'Resolved' | 'Closed';
export type TicketCategory = 'Payroll' | 'Leave' | 'Benefits' | 'ITAccess' | 'General';

export interface SupportTicketDto {
  id: number;
  raisedByEmployeeId: number;
  subject: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  assignedToUserId: number | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface TicketCommentDto {
  id: number;
  authorUserId: number;
  content: string;
  createdAt: string;
}

export interface SupportTicketDetailDto {
  ticket: SupportTicketDto;
  comments: TicketCommentDto[];
}

export const helpdeskApi = {
  create: (raisedByEmployeeId: number, subject: string, description: string, category: TicketCategory) =>
    apiClient.post<SupportTicketDto>('/api/support-tickets', { raisedByEmployeeId, subject, description, category }).then((r) => r.data),

  myTickets: (employeeId: number) =>
    apiClient.get<SupportTicketDto[]>(`/api/support-tickets/employee/${employeeId}`).then((r) => r.data),

  open: () => apiClient.get<SupportTicketDto[]>('/api/support-tickets/open').then((r) => r.data),

  detail: (id: number) => apiClient.get<SupportTicketDetailDto>(`/api/support-tickets/${id}`).then((r) => r.data),

  updateStatus: (id: number, status: TicketStatus) => apiClient.post(`/api/support-tickets/${id}/status`, { status }),

  addComment: (id: number, content: string) => apiClient.post(`/api/support-tickets/${id}/comments`, { content }),
};
