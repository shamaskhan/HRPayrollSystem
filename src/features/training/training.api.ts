import { apiClient } from '../../api/client';

export type EnrollmentStatus = 'Assigned' | 'InProgress' | 'Completed' | 'Overdue';

export interface CourseDto {
  id: number;
  title: string;
  description: string | null;
  contentUrl: string | null;
  isActive: boolean;
}

export interface CourseEnrollmentDto {
  id: number;
  courseId: number;
  courseTitle: string;
  employeeId: number;
  assignedDate: string;
  dueDate: string | null;
  completedDate: string | null;
  status: EnrollmentStatus;
}

export interface CertificationDto {
  id: number;
  employeeId: number;
  name: string;
  issuingBody: string | null;
  issuedDate: string;
  expiryDate: string | null;
  fileUrl: string | null;
}

export const trainingApi = {
  listCourses: () => apiClient.get<CourseDto[]>('/api/training/courses').then((r) => r.data),
  createCourse: (title: string, description?: string) =>
    apiClient.post<CourseDto>('/api/training/courses', { title, description }).then((r) => r.data),

  getEnrollments: (employeeId: number) =>
    apiClient.get<CourseEnrollmentDto[]>(`/api/training/enrollments/employee/${employeeId}`).then((r) => r.data),
  assign: (courseId: number, employeeId: number, dueDate?: string) =>
    apiClient.post<CourseEnrollmentDto>('/api/training/enrollments', { courseId, employeeId, dueDate }).then((r) => r.data),
  updateEnrollmentStatus: (id: number, status: EnrollmentStatus) =>
    apiClient.post<CourseEnrollmentDto>(`/api/training/enrollments/${id}/status`, { status }).then((r) => r.data),

  getCertifications: (employeeId: number) =>
    apiClient.get<CertificationDto[]>(`/api/training/certifications/employee/${employeeId}`).then((r) => r.data),
  addCertification: (employeeId: number, name: string, issuedDate: string, expiryDate?: string) =>
    apiClient.post<CertificationDto>('/api/training/certifications', { employeeId, name, issuedDate, expiryDate }).then((r) => r.data),
};
