import { ContractModel } from './contract-model';

export interface SkillModel {
  id: string;
  name: string;
  contractId: string;
  monthlyCost: number | null;
  contract: ContractModel;
  createdAt: string;
  updatedAt: string;
}
