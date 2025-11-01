import { ContractModel } from './contract-model';

export interface MaterialModel {
  id: string;
  name: string;
  description: string | null;
  unit: string | null;
  contractId: string;
  contract?: ContractModel;
  createdAt: string;
  updatedAt: string;
}

