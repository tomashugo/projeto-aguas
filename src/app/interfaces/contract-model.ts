import { PlanModel } from './plan-model';

export interface ContractModel {
  id: string;
  number: string;
  contractor: string;
  cnpj: string;
  cpf: string;
  alias: string;
  startValidity: string;
  endValidity: string;
  statusText: string;
  planId: string;
  plan: PlanModel;
  createdAt: string;
  updatedAt: string;
}
