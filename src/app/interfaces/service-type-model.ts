import { ContractModel } from './contract-model';
import { SkillModel } from './skill-model';

export interface ServiceTypeModel {
  id: string;
  name: string;
  estimatedTimeMin: number | null;
  estimatedCost: number | null;
  estimatedMaterial: string | null;
  estimatedReturnSuccess: number | null;
  estimatedReturnFailure: number | null;
  priority: number;
  contractId: string;
  contract: ContractModel;
  skillId: string | null;
  skill: SkillModel;
  createdAt: string;
  updatedAt: string;
}
