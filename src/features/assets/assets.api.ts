import { apiClient } from '../../api/client';

export type AssetStatus = 'Available' | 'Assigned' | 'UnderMaintenance' | 'Retired';
export type AssetCondition = 'New' | 'Good' | 'Fair' | 'Poor' | 'Damaged';

export interface AssetDto {
  id: number;
  assetTag: string;
  name: string;
  category: string;
  serialNumber: string | null;
  purchaseDate: string | null;
  purchaseCost: number | null;
  status: AssetStatus;
}

export interface AssetAssignmentDto {
  id: number;
  assetId: number;
  assetName: string;
  employeeId: number;
  assignedDate: string;
  conditionOnAssign: AssetCondition;
  returnedDate: string | null;
  conditionOnReturn: AssetCondition | null;
}

export const assetsApi = {
  list: () => apiClient.get<AssetDto[]>('/api/assets').then((r) => r.data),

  create: (assetTag: string, name: string, category: string, purchaseCost?: number) =>
    apiClient.post<AssetDto>('/api/assets', { assetTag, name, category, purchaseCost }).then((r) => r.data),

  assign: (assetId: number, employeeId: number, conditionOnAssign: AssetCondition) =>
    apiClient.post<AssetAssignmentDto>('/api/assets/assign', { assetId, employeeId, conditionOnAssign }).then((r) => r.data),

  returnAsset: (assetId: number, conditionOnReturn: AssetCondition, notes?: string) =>
    apiClient.post(`/api/assets/${assetId}/return`, { conditionOnReturn, notes }),

  forEmployee: (employeeId: number) =>
    apiClient.get<AssetAssignmentDto[]>(`/api/assets/employee/${employeeId}`).then((r) => r.data),
};
