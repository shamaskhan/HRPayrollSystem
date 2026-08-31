import { apiClient } from '../../api/client';

export type JobPostingStatus = 'Draft' | 'Open' | 'OnHold' | 'Closed';
export type ApplicationStage = 'Applied' | 'Screening' | 'Interviewing' | 'OfferExtended' | 'Hired' | 'Rejected' | 'Withdrawn';

export interface JobPostingDto {
  id: number;
  title: string;
  departmentId: number | null;
  designationId: number | null;
  description: string | null;
  status: JobPostingStatus;
  openedDate: string;
  closedDate: string | null;
}

export interface JobApplicationDto {
  id: number;
  candidateId: number;
  candidateName: string;
  jobPostingId: number;
  jobPostingTitle: string;
  stage: ApplicationStage;
  appliedAt: string;
  hiredEmployeeId: number | null;
}

export const recruitmentApi = {
  createPosting: (title: string, description?: string) =>
    apiClient.post<JobPostingDto>('/api/recruitment/postings', { title, description }).then((r) => r.data),

  listPostings: (status?: JobPostingStatus) =>
    apiClient.get<JobPostingDto[]>('/api/recruitment/postings', { params: { status } }).then((r) => r.data),

  closePosting: (id: number) => apiClient.post(`/api/recruitment/postings/${id}/close`),

  pipeline: (postingId: number) =>
    apiClient.get<JobApplicationDto[]>(`/api/recruitment/postings/${postingId}/pipeline`).then((r) => r.data),

  updateStage: (applicationId: number, stage: ApplicationStage) =>
    apiClient.post(`/api/recruitment/applications/${applicationId}/stage`, { stage }),

  scheduleInterview: (jobApplicationId: number, interviewerUserId: number, scheduledAt: string) =>
    apiClient.post('/api/recruitment/interviews', { jobApplicationId, interviewerUserId, scheduledAt }),

  createOffer: (jobApplicationId: number, offeredBasicSalary: number, proposedJoinDate: string) =>
    apiClient.post('/api/recruitment/offers', { jobApplicationId, offeredBasicSalary, proposedJoinDate }),

  hire: (applicationId: number, employeeCode: string, joinDate: string) =>
    apiClient.post<{ employeeId: number }>(`/api/recruitment/applications/${applicationId}/hire`, { employeeCode, joinDate }).then((r) => r.data),
};
