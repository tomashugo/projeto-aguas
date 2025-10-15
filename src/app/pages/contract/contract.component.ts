import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { ContractService } from 'src/app/services/contract/contract.service';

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
  selector: 'app-contract',
  templateUrl: './contract.component.html',
  styleUrl: './contract.component.css',
  standalone: false,
})
export class ContractComponent implements OnInit {
  contractData: ContractModel[] = [];

  constructor(
    private contractService: ContractService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          item.startValidity = formatDateBR(item.startValidity);
          item.endValidity = formatDateBR(item.endValidity);
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.contractData.push(item);
        });
        console.log(this.contractData);
      },
    });
  }

  editContract(contractId: string): void {
    this.router.navigate(['/contracts/edit', contractId]);
  }
}
