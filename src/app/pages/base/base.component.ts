import { format } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';

import { environment } from '../../../environments/environment';

import {
  HttpClient,
  HttpEvent,
  HttpEventType,
  HttpHeaders,
} from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  FormControl,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

import { FileUploadService } from 'src/app/services/file-upload/file-upload.service';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { IconsModule } from 'src/app/ui/icons/icons.module';
import { ValidComponent } from 'src/app/ui/icons/valid/valid.component';
import { NotValidComponent } from 'src/app/ui/icons/not-valid/not-valid.component';
import { InfoComponent } from 'src/app/ui/icons/info/info.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';
import { UserService } from 'src/app/services/user/user.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ContractModel } from 'src/app/interfaces/contract-model';

export interface OrderFieldMapping {
  modelField: string;
  columnName: string;
}

export interface OrderField {
  name: string;
  displayName: string;
  required: boolean;
}

@Component({
  templateUrl: './base.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    LucideAngularModule,
    IconsModule,
    RouterModule,
    ValidComponent,
    NotValidComponent,
    InfoComponent,
  ],
})
export class BaseComponent implements OnInit {
  @ViewChild('formInput') formInput!: any;

  contractId: string = '';
  origin: string = 'Importação';
  status: string = 'Aberto';
  isRootUser: boolean = false;
  contractData: ContractModel[] = [];

  showToast = false;
  loading = false;
  files!: any;
  form: FormGroup;
  mappingForm: FormGroup;
  uploadProgress: number = 0;
  disableUploadButton = true;
  skip: number;
  mappingCompleted = false;

  // Order model fields for mapping
  orderFields: OrderField[] = [
    { name: 'number', displayName: 'Número', required: true },
    { name: 'note', displayName: 'Observações', required: false },
    {
      name: 'installation',
      displayName: 'Número Instalação / UC',
      required: true,
    },
    {
      name: 'type',
      displayName: 'Tipo de Serviço',
      required: true,
    },
  ];

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Arquivo enviado com sucesso',
  };

  wrongTypeMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Somente são aceitos arquivos Excel (.xlsx)',
  };

  specialCharacters: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message:
      'Não serão aceitos espaços ou caracteres especiais no nome do arquivo',
  };

  invalidationMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message:
      'Não serão aceitos espaços ou caracteres especiais no nome do arquivo',
  };

  accessToken = localStorage.getItem('accessToken') as string;

  constructor(
    private readonly http: HttpClient,
    private readonly fb: FormBuilder,
    private readonly fileUploadService: FileUploadService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly userService: UserService,
    private readonly contractService: ContractService
  ) {
    this.form = this.fb.group({
      file: null,
    });

    this.mappingForm = this.fb.group({
      mappings: this.fb.array([]),
    });

    this.skip = Number(this.route.snapshot.paramMap.get('skip'));
    this.initializeMappings();
  }

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`,
    }),
  };

  compareCreatedAt(item1: any, item2: any): number {
    const date1 = new Date(item1.createdAt);
    const date2 = new Date(item2.createdAt);

    return date2.getTime() - date1.getTime();
  }

  changeInput(event?: Event): void {
    const target = event?.target as HTMLInputElement;

    if (target?.files !== null) {
      const file = target.files[0];

      const format = /[ `!@#$%^&*+=[\]{};':"\\|,<>/?~]/gm;

      if (
        file.type !==
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ) {
        this.toastMessage = this.wrongTypeMessage;
        this.showToastMessage();
        this.formInput.nativeElement.value = '';
      } else if (format.test(file.name)) {
        this.toastMessage = this.specialCharacters;
        this.showToastMessage();
        this.formInput.nativeElement.value = '';
      } else {
        this.form.patchValue({
          file,
        });

        this.form.get('file')?.updateValueAndValidity();
        this.disableUploadButton = false;
      }
    }
  }

  getFiles(): void {
    this.skip = Number(this.route.snapshot.paramMap.get('skip'));

    let skipParam;

    if (this.skip === undefined) {
      skipParam = `0`;
    } else {
      skipParam = `${this.skip}`;
    }

    this.http
      .get(`${environment.API_URL}/list-uploads/${skipParam}`, this.httpOptions)
      .subscribe((response: any) => {
        this.files = response.uploads;
        this.files.sort(this.compareCreatedAt);
        this.files.forEach((file: any) => {
          file.createdAt = format(
            new Date(file.createdAt),
            'dd/MM/yy HH:mm:ss',
            { locale: ptBR }
          );
        });
      });
  }

  ngOnInit(): void {
    this.getFiles();
    this.initializeContractSelection();
  }

  initializeContractSelection(): void {
    this.isRootUser = this.userService.isRootUser();

    if (this.isRootUser) {
      // Para usuários root, carregar lista de contratos
      this.contractService.list().subscribe({
        next: (res: any) => {
          res.contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
        },
        error: (err) => {
          console.error('Erro ao carregar contratos:', err);
        },
      });
    } else {
      // Para usuários não-root, usar contractId da conta
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
        this.contractId = accountData.contractId;
        // Carregar apenas o contrato da conta para exibição na tabela
        this.contractService.getById(accountData.contractId).subscribe({
          next: (res: any) => {
            this.contractData.push(res.contract);
          },
          error: (err) => {
            console.error('Erro ao carregar contrato da conta:', err);
          },
        });
      } else {
        console.error('ContractId não encontrado nos dados da conta');
        this.toastMessage = {
          title: 'Erro',
          color: 'bg-rose-500',
          message: 'ContractId não encontrado nos dados da conta',
        };
        this.showToastMessage();
      }
    }
  }

  showToastMessage(): void {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 4000);
  }

  async nextRoutePage() {
    await this.router.navigate(['/base', this.skip + 20]);
    this.getFiles();
  }

  async previousRoutePage() {
    await this.router.navigate(['/base', this.skip - 20]);
    this.getFiles();
  }

  submit(): void {
    this.loading = true;
    const arquivo = this.form.value.file;

    console.log('File to upload:', arquivo);
    console.log('File type:', arquivo?.type);
    console.log('File size:', arquivo?.size);
    console.log('File name:', arquivo?.name);

    if (!arquivo) {
      this.toastMessage = {
        title: 'Erro',
        color: 'bg-rose-500',
        message: 'Nenhum arquivo selecionado',
      };
      this.showToastMessage();
      this.loading = false;
      return;
    }

    // Validar se contractId está definido
    if (!this.contractId) {
      this.toastMessage = {
        title: 'Erro',
        color: 'bg-rose-500',
        message: 'Por favor, selecione um contrato antes de fazer o upload',
      };
      this.showToastMessage();
      this.loading = false;
      return;
    }

    this.disableUploadButton = true;

    // Prepare mapping data
    const mappingData = this.prepareMappingData();

    // Create FormData to send both file and mapping data
    const formData = new FormData();
    formData.append('file', arquivo);

    // Add mapping data as separate form fields
    formData.append('contractId', mappingData.contractId);
    formData.append('origin', mappingData.origin);
    formData.append('status', mappingData.status);
    formData.append('fieldMappings', JSON.stringify(mappingData.fieldMappings));

    // Create headers without Content-Type to let browser set it for FormData
    const uploadHeaders = new HttpHeaders({
      Authorization: `Bearer ${this.accessToken}`,
    });

    this.http
      .post<any>(`${environment.API_URL}/upload`, formData, {
        reportProgress: true,
        observe: 'events',
        headers: uploadHeaders,
      })
      .subscribe({
        next: (event: HttpEvent<HttpEventType>) => {
          switch (event.type) {
            case HttpEventType.UploadProgress:
              if (event.total !== null && event.total !== undefined) {
                this.uploadProgress = Math.round(
                  (event.loaded / event.total) * 100
                );
              }
              break;
            case HttpEventType.Response:
              switch (event.status) {
                case 200:
                  this.toastMessage = this.successMessage;
                  this.showToastMessage();
                  this.getFiles();
                  this.formInput.nativeElement.value = '';
                  this.form.reset();
                  setTimeout(() => {
                    this.uploadProgress = 0;
                    this.loaded();
                  }, 0);
                  break;
                default:
                  this.toastMessage = {
                    title: 'Erro',
                    color: 'bg-rose-500',
                    message: 'Erro ao fazer upload do arquivo',
                  };
                  this.showToastMessage();
                  this.loaded();
              }
              break;
          }
        },
        error: (error) => {
          console.error('Upload error:', error);
          this.toastMessage = {
            title: 'Erro',
            color: 'bg-rose-500',
            message: 'Erro ao fazer upload do arquivo',
          };
          this.showToastMessage();
          this.loaded();
        },
      });
  }

  prepareMappingData(): any {
    const mappings = this.mappingForm.value.mappings;

    // Transform mappings into a more usable format
    const mappingConfig = {
      contractId: this.contractId,
      origin: this.origin,
      status: this.status,
      fieldMappings: mappings.map((mapping: any) => ({
        modelField: mapping.modelField,
        columnName: mapping.columnName,
      })),
    };

    console.log('Mapping data being sent:', mappingConfig);
    return mappingConfig;
  }

  showInvalidation(event: string): void {
    this.invalidationMessage.message = event;
    this.toastMessage = this.invalidationMessage;
    this.showToastMessage();
  }

  closeToast(): void {
    this.showToast = false;
  }

  loaded(): void {
    setTimeout(() => {
      this.loading = false;
    });
  }

  get mappings() {
    return this.mappingForm.get('mappings') as FormArray;
  }

  initializeMappings(): void {
    // Initialize with required fields first
    const requiredFields = this.orderFields.filter((field) => field.required);
    requiredFields.forEach((field) => {
      this.addMapping(field.name);
    });
  }

  addMapping(selectedField?: string): void {
    const mappingGroup = this.fb.group({
      modelField: [selectedField || '', Validators.required],
      columnName: ['', Validators.required],
    });
    this.mappings.push(mappingGroup);
  }

  removeMapping(index: number): void {
    const mapping = this.mappings.at(index);
    const modelField = mapping.get('modelField')?.value;
    const field = this.orderFields.find((f) => f.name === modelField);

    // Don't allow removal of required fields
    if (field?.required) {
      return;
    }

    this.mappings.removeAt(index);
  }

  canRemoveMapping(index: number): boolean {
    const mapping = this.mappings.at(index);
    const modelField = mapping.get('modelField')?.value;
    const field = this.orderFields.find((f) => f.name === modelField);
    return !field?.required;
  }

  getAvailableFields(): OrderField[] {
    const usedFields = this.mappings.controls
      .map((control) => control.get('modelField')?.value)
      .filter((value) => value);

    return this.orderFields.filter((field) => !usedFields.includes(field.name));
  }

  onFieldChange(index: number): void {
    // This method can be used to handle field selection changes if needed
  }

  completeMapping(): void {
    if (this.mappingForm.valid) {
      this.mappingCompleted = true;
      this.toastMessage = {
        title: 'Sucesso',
        color: 'bg-emerald-500',
        message:
          'Mapeamento de campos concluído. Agora você pode fazer upload do arquivo.',
      };
      this.showToastMessage();
    } else {
      this.toastMessage = {
        title: 'Erro',
        color: 'bg-rose-500',
        message:
          'Por favor, preencha todos os campos obrigatórios do mapeamento.',
      };
      this.showToastMessage();
    }
  }

  resetMapping(): void {
    this.mappingCompleted = false;
    this.clearMappings();
    this.initializeMappings();
  }

  getContractDisplay(contractId: string): string {
    if (!contractId) {
      return '-';
    }

    const contract = this.contractData.find((c) => c.id === contractId);
    if (!contract) {
      return '-';
    }

    return `${contract.number} - ${contract.contractor}`;
  }

  clearMappings(): void {
    while (this.mappings.length !== 0) {
      this.mappings.removeAt(0);
    }
  }
}
