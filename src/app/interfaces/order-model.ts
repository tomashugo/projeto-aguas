import { ContractModel } from './contract-model';
import { ConsumerUnitModel } from './consumer-unit-model';
import { ServiceTypeModel } from './service-type-model';
import { StatusModel } from './status-model';

export interface OrderModel {
  id: string;
  number: string;
  openedAt: string | null;
  openedHour: string | null;
  closedAt: string | null;
  closedHour: string | null;
  origin: string | null;
  note: string | null;
  attachments: string[];
  contractId: string;
  contract: ContractModel;
  consumerUnitId: string | null;
  consumerUnit: ConsumerUnitModel | null;
  serviceTypeId: string | null;
  serviceType: ServiceTypeModel | null;
  statusId: string | null;
  status: StatusModel | null;
  createdAt: string;
  updatedAt: string;
}
