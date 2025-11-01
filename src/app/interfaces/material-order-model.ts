import { ContractModel } from './contract-model';
import { MaterialModel } from './material-model';
import { WarehouseModel } from './warehouse-model';
import { OrderModel } from './order-model';

export interface MaterialOrderModel {
  id: string;
  materialId: string;
  material?: MaterialModel;
  warehouseId: string | null;
  warehouse?: WarehouseModel | null;
  orderId: string | null;
  order?: OrderModel | null;
  quantity: number;
  contractId: string;
  contract?: ContractModel;
  createdAt: string;
  updatedAt: string;
}

