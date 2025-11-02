import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { WarehouseModel } from 'src/app/interfaces/warehouse-model';
import { WarehouseService } from 'src/app/services/warehouse/warehouse.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { UserService } from 'src/app/services/user/user.service';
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
  selector: 'app-warehouses',
  templateUrl: './warehouses.component.html',
  styleUrl: './warehouses.component.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MaterialsTabsComponent,
    LucideAngularModule,
    MaterialHeaderComponent,
  ],
})
export class WarehousesComponent implements OnInit {
  warehouseData: WarehouseModel[] = [];
  contractData: ContractModel[] = [];
  private contractCache: Map<string, ContractModel> = new Map();
  private loadingContracts: Set<string> = new Set();

  constructor(
    private warehouseService: WarehouseService,
    private contractService: ContractService,
    private userService: UserService,
    public router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const isRoot = this.userService.isRootUser();

    if (isRoot) {
      // Para usuários root, carrega todos os contratos
      this.contractService.list().subscribe({
        next: (res: any) => {
          if (res.contracts && Array.isArray(res.contracts)) {
            this.contractData = res.contracts;
            res.contracts.forEach((contract: ContractModel) => {
              this.contractCache.set(contract.id, contract);
            });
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
    } else {
      // Para usuários não root, carrega apenas o contrato do próprio usuário
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
        this.contractService.getById(accountData.contractId).subscribe({
          next: (res: any) => {
            if (res.contract) {
              this.contractData = [res.contract];
              this.contractCache.set(accountData.contractId, res.contract);
            }
            this.loadWarehouses();
          },
          error: (err) => {
            console.error('Error loading user contract:', err);
            this.loadWarehouses();
          },
        });
      } else {
        // Se não tem contractId, carrega warehouses direto
        this.loadWarehouses();
      }
    }
  }

  loadWarehouses(): void {
    this.warehouseService.list().subscribe({
      next: (res: any) => {
        if (res.warehouses && Array.isArray(res.warehouses)) {
          res.warehouses.forEach((item: any) => {
            // Debug: log para ver o que está vindo da API
            console.log('Warehouse item from API:', item);

            const warehouse: WarehouseModel = {
              ...item,
              createdAt: formatDateBR(item.createdAt),
              updatedAt: formatDateBR(item.updatedAt),
            };

            // Se a API já retornou o contract completo, usa ele e adiciona ao cache
            if (
              item.contract &&
              item.contract.number &&
              item.contract.contractor
            ) {
              warehouse.contract = item.contract;
              this.contractCache.set(warehouse.contractId, item.contract);
            } else {
              // Caso contrário, busca na lista de contratos carregados
              const contract = this.contractData.find(
                (c) => c.id === warehouse.contractId
              );
              if (contract) {
                warehouse.contract = contract;
                this.contractCache.set(warehouse.contractId, contract);
              } else {
                // Se não encontrou na lista, tenta buscar individualmente
                // Isso pode falhar para usuários não root se o contrato não for deles
                this.loadContractById(warehouse.contractId);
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

  loadContractById(contractId: string): void {
    // Evita buscar múltiplas vezes o mesmo contrato
    if (
      this.contractCache.has(contractId) ||
      this.loadingContracts.has(contractId)
    ) {
      return;
    }

    // Marca como carregando para evitar múltiplas requisições simultâneas
    this.loadingContracts.add(contractId);

    console.log(`Attempting to load contract ${contractId}...`);

    this.contractService.getById(contractId).subscribe({
      next: (res: any) => {
        console.log(`Contract ${contractId} loaded:`, res);
        if (res.contract) {
          const contract = res.contract;
          this.contractCache.set(contractId, contract);

          // Atualiza o warehouse com o contrato carregado
          const warehouse = this.warehouseData.find(
            (w) => w.contractId === contractId
          );
          if (warehouse) {
            warehouse.contract = contract;
            // Força a detecção de mudanças para atualizar a view
            this.cdr.detectChanges();
          }
        }
        this.loadingContracts.delete(contractId);
      },
      error: (err) => {
        console.error(`Error loading contract ${contractId}:`, err);
        this.loadingContracts.delete(contractId);
      },
    });
  }

  getContractDisplay(warehouse: WarehouseModel): string {
    if (!warehouse.contractId) {
      return '-';
    }

    // Primeiro verifica se já tem o objeto contract com dados completos
    if (
      warehouse.contract &&
      warehouse.contract.number &&
      warehouse.contract.contractor
    ) {
      return `${warehouse.contract.number} - ${warehouse.contract.contractor}`;
    }

    // Tenta buscar no cache
    const cachedContract = this.contractCache.get(warehouse.contractId);
    if (cachedContract && cachedContract.number && cachedContract.contractor) {
      // Atualiza o warehouse para não precisar buscar novamente
      warehouse.contract = cachedContract;
      return `${cachedContract.number} - ${cachedContract.contractor}`;
    }

    // Tenta buscar na lista de contratos carregados
    const contract = this.contractData.find(
      (c) => c.id === warehouse.contractId
    );
    if (contract && contract.number && contract.contractor) {
      this.contractCache.set(warehouse.contractId, contract);
      warehouse.contract = contract;
      return `${contract.number} - ${contract.contractor}`;
    }

    // Se não encontrou e ainda não está carregando, tenta carregar
    if (!this.loadingContracts.has(warehouse.contractId)) {
      this.loadContractById(warehouse.contractId);
    }

    // Retorna o ID temporariamente enquanto carrega ou se falhar
    return warehouse.contractId;
  }

  editWarehouse(warehouseId: string): void {
    this.router.navigate(['/warehouses/edit', warehouseId]);
  }
}
