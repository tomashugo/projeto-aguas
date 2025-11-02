import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MaterialOrderModel } from 'src/app/interfaces/material-order-model';
import { MaterialOrderService } from 'src/app/services/material-order/material-order.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { MaterialsTabsComponent } from '../../ui/materials-tabs/materials-tabs.component';
import { LucideAngularModule } from 'lucide-angular';
import { MaterialHeaderComponent } from '../../ui/material-header/material-header.component';

export function formatDateBR(isoString: string): string {
  if (!isoString) return '';

  const date = new Date(isoString);

  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();

  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

@Component({
  selector: 'app-material-usage',
  templateUrl: './material-usage.component.html',
  styleUrl: './material-usage.component.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MaterialHeaderComponent,
    MaterialsTabsComponent,
    LucideAngularModule,
  ],
})
export class MaterialUsageComponent implements OnInit {
  materialOrderData: MaterialOrderModel[] = [];
  contractData: ContractModel[] = [];

  constructor(
    private materialOrderService: MaterialOrderService,
    private contractService: ContractService
  ) {}

  ngOnInit(): void {
    // Carrega contratos primeiro
    this.contractService.list().subscribe({
      next: (res: any) => {
        if (res.contracts && Array.isArray(res.contracts)) {
          this.contractData = res.contracts;
        }
        // Depois carrega os material orders
        this.loadMaterialOrders();
      },
      error: (err) => {
        console.error('Error loading contracts:', err);
        // Tenta carregar material orders mesmo se contratos falharem
        this.loadMaterialOrders();
      },
    });
  }

  loadMaterialOrders(): void {
    this.materialOrderService.list().subscribe({
      next: (res: any) => {
        // Tenta diferentes formatos de resposta
        const materialOrders =
          res.materialOrders || res.material_orders || res.data || [];

        if (Array.isArray(materialOrders)) {
          materialOrders.forEach((item: any) => {
            const materialOrder: any = {
              ...item,
              createdAt: formatDateBR(item.createdAt),
              updatedAt: formatDateBR(item.updatedAt),
              // Preserva a estrutura order com contract se existir
              order: item.order
                ? {
                    ...item.order,
                    contract: item.order.contract || null,
                  }
                : null,
            };

            // Se a API já retornou o contract no nível raiz, usa ele
            if (item.contract) {
              materialOrder.contract = item.contract;
            } else if (!materialOrder.order?.contract) {
              // Caso contrário, busca na lista de contratos carregados
              const contractId =
                materialOrder.order?.contractId || materialOrder.contractId;
              if (contractId) {
                const contract = this.contractData.find(
                  (c) => c.id === contractId
                );
                if (contract) {
                  materialOrder.contract = contract;
                }
              }
            }

            this.materialOrderData.push(materialOrder);
          });
        }
      },
      error: (err) => {
        console.error('Error loading material orders:', err);
      },
    });
  }
}
