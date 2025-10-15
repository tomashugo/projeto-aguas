import { ContractModel } from './contract-model';
import { SkillModel } from './skill-model';

export interface TeamModel {
  id: string;
  identifier: string;
  carPlate: string | null;
  skillId: string | null;
  skill: SkillModel | null;
  contractId: string;
  contract: ContractModel;
  createdAt: string;
  updatedAt: string;
}
