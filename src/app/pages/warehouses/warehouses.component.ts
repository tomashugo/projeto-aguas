import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { WarehouseModel } from 'src/app/interfaces/warehouse-model';
import { WarehouseService } from 'src/app/services/warehouse/warehouse.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { MaterialsTabsComponent } from '../../ui/materials-tabs/materials-tabs.component';
import { LucideAngularModule } from 'lucide-angular';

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
  selector: 'app-warehouses',
  templateUrl: './warehouses.component.html',
  styleUrl: './warehouses.component.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AdmHeaderComponent,
    MaterialsTabsComponent,
    LucideAngularModule,
  ],
})
export class WarehousesComponent implements OnInit {
  warehouseData: WarehouseModel[] = [];
  contractData: ContractModel[] = [];

  constructor(
    private warehouseService: WarehouseService,
    private contractService: ContractService,
    public router: Router
  ) {}

  ngOnInit(): void {
    // Carrega contratos primeiro
    this.contractService.list().subscribe({
      next: (res: any) => {
        if (res.contracts && Array.isArray(res.contracts)) {
          this.contractData = res.contracts;
        }
        // Depois carrega os warehouses
        this.loadWarehouses();
      },
      error: (err) => {
        console.error('Error loading contracts:', err);
        // Tenta carregar warehouses mesmo se contratos falharem
        this.loadWarehouses();
      },
    });
  }

  loadWarehouses(): void {
    this.warehouseService.list().subscribe({
      next: (res: any) => {
        if (res.warehouses && Array.isArray(res.warehouses)) {
          res.warehouses.forEach((item: any) => {
            const warehouse: WarehouseModel = {
              ...item,
              createdAt: formatDateBR(item.createdAt),
              updatedAt: formatDateBR(item.updatedAt),
            };

            // Se a API já retornou o contract, usa ele
            if (item.contract) {
              warehouse.contract = item.contract;
            } else {
              // Caso contrário, busca na lista de contratos carregados
              const contract = this.contractData.find(
                (c) => c.id === warehouse.contractId
              );
              if (contract) {
                warehouse.contract = contract;
              }
            }

            this.warehouseData.push(warehouse);
          });
        }
      },
      error: (err) => {
        console.error('Error loading warehouses:', err);
      },
    });
  }

  editWarehouse(warehouseId: string): void {
    this.router.navigate(['/warehouses/edit', warehouseId]);
  }
}

