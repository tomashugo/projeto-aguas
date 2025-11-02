import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MaterialModel } from 'src/app/interfaces/material-model';
import { MaterialService } from 'src/app/services/material/material.service';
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
  selector: 'app-materials-list',
  templateUrl: './materials-list.component.html',
  styleUrl: './materials-list.component.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MaterialsTabsComponent,
    LucideAngularModule,
    MaterialHeaderComponent,
  ],
})
export class MaterialsListComponent implements OnInit {
  materialData: MaterialModel[] = [];
  contractData: ContractModel[] = [];

  constructor(
    private materialService: MaterialService,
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
        // Depois carrega os materiais
        this.loadMaterials();
      },
      error: (err) => {
        console.error('Error loading contracts:', err);
        // Tenta carregar materiais mesmo se contratos falharem
        this.loadMaterials();
      },
    });
  }

  loadMaterials(): void {
    this.materialService.list().subscribe({
      next: (res: any) => {
        if (res.materials && Array.isArray(res.materials)) {
          res.materials.forEach((item: any) => {
            const material: MaterialModel = {
              ...item,
              createdAt: formatDateBR(item.createdAt),
              updatedAt: formatDateBR(item.updatedAt),
            };

            // Se a API já retornou o contract, usa ele
            if (item.contract) {
              material.contract = item.contract;
            } else {
              // Caso contrário, busca na lista de contratos carregados
              const contract = this.contractData.find(
                (c) => c.id === material.contractId
              );
              if (contract) {
                material.contract = contract;
              }
            }

            this.materialData.push(material);
          });
        }
      },
      error: (err) => {
        console.error('Error loading materials:', err);
      },
    });
  }

  editMaterial(materialId: string): void {
    this.router.navigate(['/materials/edit', materialId]);
  }
}
