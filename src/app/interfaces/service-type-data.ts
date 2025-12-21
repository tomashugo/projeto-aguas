export interface ServiceTypeData {
  name: string;
  estimatedTimeMin: number | null;
  estimatedCost: number | null;
  estimatedMaterial: string | null;
  estimatedReturnSuccess?: number | null;
  estimatedReturnFailure?: number | null;
  contractId: string;
  skillId: string | null;
}
