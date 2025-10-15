import { ContractModel } from './contract-model';
import { BusinessPartnerModel } from './business-partner-model';

export interface ConsumerUnitModel {
  id: string;
  installation: string;
  address: string | null;
  cep: string | null;
  latitude: number | null;
  longitude: number | null;
  meter: string | null;
  contractId: string;
  contract: ContractModel;
  partnerId: string | null;
  partner: BusinessPartnerModel;
  createdAt: string;
  updatedAt: string;
}
