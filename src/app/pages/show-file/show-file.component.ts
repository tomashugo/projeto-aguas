import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ContractModel } from 'src/app/interfaces/contract-model';

export interface UploadedFileModel {
  id: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  destination: string;
  filename: string;
  size: number;
  status: 'valid' | 'invalid' | 'waiting' | 'working';
  contractId?: string;
  origin?: string;
  fieldMappings?: Record<string, any>;
  createdAt: Date;
  createdBy: string;
  // Novos campos de processamento de pedidos (apenas para status 'valid')
  createdOrders?: number;
  ignoredOrders?: number;
  ordersWithError?: number;
  processedOrders?: number;
}

@Component({
  selector: 'app-show-file',
  templateUrl: './show-file.component.html',
  styleUrls: ['./show-file.component.css'],
  standalone: true,
  imports: [CommonModule],
})
export class ShowFileComponent implements OnInit {
  fileId!: string;
  fileData!: UploadedFileModel;
  loading = true;
  error = false;
  contractData: ContractModel | null = null;

  accessToken = localStorage.getItem('accessToken') as string;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`,
    }),
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private contractService: ContractService
  ) {}

  ngOnInit(): void {
    this.fileId = this.route.snapshot.paramMap.get('id') || '';
    this.loadFileData();
  }

  loadFileData(): void {
    this.http
      .get<UploadedFileModel>(
        `${environment.API_URL}/load-upload/${this.fileId}`,
        this.httpOptions
      )
      .subscribe({
        next: (data) => {
          console.log('File data:', data);
          this.fileData = data;
          this.loadContractData();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading file data:', error);
          this.error = true;
          this.loading = false;
        },
      });
  }

  loadContractData(): void {
    if (this.fileData?.contractId) {
      this.contractService.getById(this.fileData.contractId).subscribe({
        next: (res: any) => {
          this.contractData = res.contract;
        },
        error: (err) => {
          console.error('Erro ao carregar dados do contrato:', err);
          this.contractData = null;
        },
      });
    }
  }

  getContractDisplay(): string {
    if (!this.contractData) {
      return '-';
    }
    return `${this.contractData.number} - ${this.contractData.contractor}`;
  }

  goBack(): void {
    this.router.navigate(['/base']);
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR');
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'valid':
        return 'bg-green-100 text-green-800';
      case 'invalid':
        return 'bg-red-100 text-red-800';
      case 'waiting':
        return 'bg-yellow-100 text-yellow-800';
      case 'working':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'valid':
        return 'Válido';
      case 'invalid':
        return 'Inválido';
      case 'waiting':
        return 'Aguardando';
      case 'working':
        return 'Processando';
      default:
        return 'Desconhecido';
    }
  }

  hasProcessingData(): boolean {
    return (
      this.fileData?.status === 'valid' &&
      (this.fileData?.createdOrders !== undefined ||
        this.fileData?.ignoredOrders !== undefined ||
        this.fileData?.ordersWithError !== undefined ||
        this.fileData?.processedOrders !== undefined)
    );
  }

  getTotalOrders(): number {
    if (!this.hasProcessingData()) return 0;
    return this.fileData?.processedOrders || 0;
  }

  getSuccessRate(): number {
    if (
      !this.hasProcessingData() ||
      !this.fileData?.processedOrders ||
      this.fileData.processedOrders === 0
    )
      return 0;
    const successful = this.fileData?.createdOrders || 0;
    return Math.round((successful / this.fileData.processedOrders) * 100);
  }

  downloadProcessLog(): void {
    if (!this.fileId) {
      console.error('File ID not available');
      return;
    }

    // Atualiza o token para garantir que está válido
    const currentToken = localStorage.getItem('accessToken') as string;
    const downloadOptions = {
      headers: new HttpHeaders({
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
        Authorization: `Bearer ${currentToken}`,
      }),
      responseType: 'blob' as 'json', // Importante para download de arquivo
    };

    this.http
      .get(
        `${environment.API_URL}/upload-process-log-download/${this.fileId}`,
        downloadOptions
      )
      .subscribe({
        next: (response: any) => {
          // Cria um blob com o conteúdo do arquivo
          const blob = new Blob([response], { type: 'text/plain' });

          // Cria um link temporário para download
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;

          // Define o nome do arquivo
          const fileName = `process-log-${this.fileId}.txt`;
          link.download = fileName;

          // Adiciona o link ao DOM, clica e remove
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          // Libera a URL do objeto
          window.URL.revokeObjectURL(url);

          console.log('Process log downloaded successfully');
        },
        error: (error) => {
          console.error('Error downloading process log:', error);
          // Aqui você pode adicionar uma notificação de erro para o usuário
        },
      });
  }
}
