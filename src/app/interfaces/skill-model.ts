import { ContractModel } from './contract-model';

export interface SkillModel {
  id: string;
  name: string;
  contractId: string;
  contract: ContractModel;
  createdAt: string;
  updatedAt: string;
}
