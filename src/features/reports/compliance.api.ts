import { apiClient } from '../../api/client';

export interface ComplianceSourceDto {
  title: string;
  url: string;
  snippet: string;
}

export interface ComplianceCheckResponseDto {
  topic: string;
  country: string;
  currentConfigurationSummary: string;
  assessment: string;
  sources: ComplianceSourceDto[];
}

export const complianceApi = {
  check: (country: string, topic: string) =>
    apiClient.post<ComplianceCheckResponseDto>('/api/compliance/check', { country, topic }).then((r) => r.data),
};
