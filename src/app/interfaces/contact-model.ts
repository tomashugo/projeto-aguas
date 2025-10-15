import { ContactTypeModel } from './contact-type-model';
import { ContractModel } from './contract-model';

export interface ContactModel {
  id: string;
  name: string;
  email: string;
  nickname: string;
  note: string;
  contractId: string;
  contract: ContractModel;
  typeId: string;
  type: ContactTypeModel;
  createdAt: string;
  updatedAt: string;
}
