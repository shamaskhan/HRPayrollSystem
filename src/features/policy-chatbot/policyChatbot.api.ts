import { apiClient } from '../../api/client';

// Mirrors HrPayroll.Application.Dtos.PolicyChatbotDtos.cs
export interface PolicySourceDto {
  documentFileName: string;
  content: string;
}

export interface AskPolicyResponse {
  answer: string;
  sources: PolicySourceDto[];
}

export const policyChatbotApi = {
  ask: (question: string) =>
    apiClient.post<AskPolicyResponse>('/api/policy-chatbot/ask', { question }).then((r) => r.data),

  ingest: (fileName: string, text: string) =>
    apiClient.post('/api/policy-chatbot/ingest', { fileName, text }).then((r) => r.data),
};
