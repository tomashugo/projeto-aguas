import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MaterialOrderModel } from 'src/app/interfaces/material-order-model';
import { MaterialOrderService } from 'src/app/services/material-order/material-order.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { MaterialsTabsComponent } from '../../ui/materials-tabs/materials-tabs.component';
import { LucideAngularModule } from 'lucide-angular';
import { MaterialHeaderComponent } from '../../ui/material-header/material-header.component';
import * as XLSX from 'xlsx';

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

interface MaterialSummary {
  materialId: string;
  materialName: string;
  totalQuantity: number;
}

@Component({
  selector: 'app-material-usage',
  templateUrl: './material-usage.component.html',
  styleUrl: './material-usage.component.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MaterialHeaderComponent,
    MaterialsTabsComponent,
    LucideAngularModule,
  ],
})
export class MaterialUsageComponent implements OnInit {
  materialOrderData: MaterialOrderModel[] = [];
  contractData: ContractModel[] = [];
  startDate: string = '';
  endDate: string = '';
  materialSummary: MaterialSummary[] = [];
  rawMaterialOrderData: any[] = []; // Armazena dados brutos antes da formatação

  constructor(
    private materialOrderService: MaterialOrderService,
    private contractService: ContractService
  ) {}

  ngOnInit(): void {
    // Inicializa faixa de datas
    this.initializeDateRange();
    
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

        // Limpa arrays antes de recarregar
        this.materialOrderData = [];
        this.rawMaterialOrderData = [];

        if (Array.isArray(materialOrders)) {
          materialOrders.forEach((item: any) => {
            // Armazena dados brutos para filtro de data
            this.rawMaterialOrderData.push(item);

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
        
        // Após carregar dados, recalcula sumarização
        this.calculateSummary();
      },
      error: (err) => {
        console.error('Error loading material orders:', err);
      },
    });
  }

  initializeDateRange(): void {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // Formata como YYYY-MM-DD
    const formatDate = (date: Date): string => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    this.startDate = formatDate(firstDay);
    this.endDate = formatDate(now);
  }

  onDateRangeChanged(): void {
    // Valida que endDate >= startDate
    if (this.endDate < this.startDate) {
      this.endDate = this.startDate;
    }
    this.calculateSummary();
  }

  calculateSummary(): void {
    if (!this.startDate || !this.endDate || this.rawMaterialOrderData.length === 0) {
      this.materialSummary = [];
      return;
    }

    // Converte datas de string YYYY-MM-DD para Date (início e fim do dia)
    const startDateObj = new Date(this.startDate + 'T00:00:00');
    const endDateObj = new Date(this.endDate + 'T23:59:59');

    // Filtra por faixa de tempo usando dados brutos (com createdAt original)
    const filteredOrders = this.rawMaterialOrderData.filter((item: any) => {
      if (!item.createdAt) return false;
      
      const itemDate = new Date(item.createdAt);
      
      // Compara apenas data (ignora hora) para evitar problemas de timezone
      const itemYear = itemDate.getFullYear();
      const itemMonth = itemDate.getMonth();
      const itemDay = itemDate.getDate();
      
      const startYear = startDateObj.getFullYear();
      const startMonth = startDateObj.getMonth();
      const startDay = startDateObj.getDate();
      
      const endYear = endDateObj.getFullYear();
      const endMonth = endDateObj.getMonth();
      const endDay = endDateObj.getDate();
      
      // Cria objetos Date apenas com ano/mês/dia para comparação
      const itemDateOnly = new Date(itemYear, itemMonth, itemDay);
      const startDateOnly = new Date(startYear, startMonth, startDay);
      const endDateOnly = new Date(endYear, endMonth, endDay);
      
      return itemDateOnly >= startDateOnly && itemDateOnly <= endDateOnly;
    });

    // Agrupa por material e soma quantidades
    const summaryMap = new Map<string, MaterialSummary>();

    filteredOrders.forEach((item: any) => {
      const materialId = item.material?.id || item.materialId || 'unknown';
      const materialName = item.material?.name || item.materialId || '-';
      const quantity = Number(item.quantity) || 0;

      if (summaryMap.has(materialId)) {
        const existing = summaryMap.get(materialId)!;
        existing.totalQuantity += quantity;
      } else {
        summaryMap.set(materialId, {
          materialId: materialId,
          materialName: materialName,
          totalQuantity: quantity,
        });
      }
    });

    // Converte para array e ordena por quantidade total (decrescente)
    this.materialSummary = Array.from(summaryMap.values()).sort(
      (a, b) => b.totalQuantity - a.totalQuantity
    );
  }

  getFormattedDateRange(): string {
    if (!this.startDate || !this.endDate) return '';
    
    const formatDateBR = (dateStr: string): string => {
      const [y, m, d] = dateStr.split('-');
      return `${d}/${m}/${y}`;
    };
    
    return `${formatDateBR(this.startDate)} a ${formatDateBR(this.endDate)}`;
  }

  downloadSummaryExcel(): void {
    if (this.materialSummary.length === 0) {
      return;
    }

    // Prepara dados da planilha
    const worksheetData: any[] = [];

    // Linha 1: Título
    worksheetData.push(['Sumarização de Materiais Utilizados']);

    // Linha 2: Período
    const periodText = `Período: ${this.getFormattedDateRange()}`;
    worksheetData.push([periodText]);

    // Linha 3: Vazia
    worksheetData.push([]);

    // Linha 4: Cabeçalhos
    worksheetData.push(['Material', 'Quantidade Total']);

    // Linhas seguintes: Dados
    this.materialSummary.forEach((summary) => {
      worksheetData.push([summary.materialName, summary.totalQuantity]);
    });

    // Cria workbook e worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Ajusta largura das colunas
    worksheet['!cols'] = [
      { wch: 30 }, // Coluna Material
      { wch: 18 }, // Coluna Quantidade Total
    ];

    // Cria workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sumarização');

    // Gera nome do arquivo com período
    const formatDateForFileName = (dateStr: string): string => {
      const [y, m, d] = dateStr.split('-');
      return `${d}-${m}-${y}`;
    };

    const fileName = `sumarizacao-materiais-${formatDateForFileName(this.startDate)}-a-${formatDateForFileName(this.endDate)}.xlsx`;

    // Faz download
    XLSX.writeFile(workbook, fileName);
  }
}
