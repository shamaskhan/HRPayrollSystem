import { apiClient } from '../../api/client';

export type GoalStatus = 'NotStarted' | 'InProgress' | 'Completed' | 'Missed';
export type ReviewStatus = 'Draft' | 'SubmittedByEmployee' | 'SubmittedByManager' | 'Finalized';

export interface GoalDto {
  id: number;
  employeeId: number;
  title: string;
  description: string | null;
  targetDate: string;
  status: GoalStatus;
  progressPercent: number;
}

export interface ReviewCycleDto {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Open' | 'Closed';
}

export interface PerformanceReviewDto {
  id: number;
  reviewCycleId: number;
  employeeId: number;
  reviewerUserId: number;
  selfAssessment: string | null;
  managerAssessment: string | null;
  overallRating: number | null;
  status: ReviewStatus;
}

export const performanceApi = {
  getGoals: (employeeId: number) => apiClient.get<GoalDto[]>(`/api/performance/goals/employee/${employeeId}`).then((r) => r.data),
  createGoal: (employeeId: number, title: string, targetDate: string, description?: string) =>
    apiClient.post<GoalDto>('/api/performance/goals', { employeeId, title, description, targetDate }).then((r) => r.data),
  updateGoalProgress: (id: number, progressPercent: number, status: GoalStatus) =>
    apiClient.post<GoalDto>(`/api/performance/goals/${id}/progress`, { progressPercent, status }).then((r) => r.data),

  listCycles: () => apiClient.get<ReviewCycleDto[]>('/api/performance/review-cycles').then((r) => r.data),
  createCycle: (name: string, startDate: string, endDate: string) =>
    apiClient.post<ReviewCycleDto>('/api/performance/review-cycles', { name, startDate, endDate }).then((r) => r.data),

  getReviews: (employeeId: number) => apiClient.get<PerformanceReviewDto[]>(`/api/performance/reviews/employee/${employeeId}`).then((r) => r.data),
  initiateReview: (reviewCycleId: number, employeeId: number, reviewerUserId: number) =>
    apiClient.post<PerformanceReviewDto>('/api/performance/reviews', { reviewCycleId, employeeId, reviewerUserId }).then((r) => r.data),
  submitSelf: (id: number, selfAssessment: string) =>
    apiClient.post<PerformanceReviewDto>(`/api/performance/reviews/${id}/self-assessment`, { selfAssessment }).then((r) => r.data),
  submitManager: (id: number, managerAssessment: string, overallRating: number) =>
    apiClient.post<PerformanceReviewDto>(`/api/performance/reviews/${id}/manager-assessment`, { managerAssessment, overallRating }).then((r) => r.data),
  finalize: (id: number) => apiClient.post<PerformanceReviewDto>(`/api/performance/reviews/${id}/finalize`).then((r) => r.data),
};
