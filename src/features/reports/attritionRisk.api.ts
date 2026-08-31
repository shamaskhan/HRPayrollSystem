import { apiClient } from '../../api/client';

export interface AttritionRiskFactorDto {
  factorName: string;
  points: number;
  explanation: string;
}

export interface AttritionRiskDto {
  employeeId: number;
  employeeName: string;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  factors: AttritionRiskFactorDto[];
}

export const attritionRiskApi = {
  getAll: () => apiClient.get<AttritionRiskDto[]>('/api/attrition-risk').then((r) => r.data),
};
