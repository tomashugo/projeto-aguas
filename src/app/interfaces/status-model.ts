import { ContractModel } from './contract-model';

export interface StatusModel {
  id: string;
  name: string;
  contractId: string;
  contract: ContractModel;
  createdAt: string;
  updatedAt: string;
}
