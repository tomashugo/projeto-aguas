import { ContractModel } from './contract-model';

export interface WarehouseModel {
  id: string;
  name: string;
  address: string | null;
  contractId: string;
  contract?: ContractModel;
  createdAt: string;
  updatedAt: string;
}

