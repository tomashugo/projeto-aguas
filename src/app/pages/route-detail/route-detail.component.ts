import { environment } from '../../../environments/environment';

import {
  HttpClient,
  HttpErrorResponse,
  HttpEventType,
  HttpHeaders,
} from '@angular/common/http';
import { Component, Inject, DOCUMENT } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import {
  AbstractControlOptions,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FilterModel } from 'src/domain/filter';
import { ColectorValidator } from 'src/form-validators/colector-validator';
import { httpOptions } from 'config/http-options';
import { ToastMessage } from 'src/app/interfaces/toast-message';

@Component({
  templateUrl: './route-detail.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
})
export class RouteDetailComponent {
  validUploads!: any;
  qtClients!: number;
  form!: FormGroup;
  showErrorMessages = false;
  showToast = false;
  id!: string;
  filter!: FilterModel;
  isDisabled = true;
  linkDownloadSobras = '';
  includeComunidades!: boolean;
  includeRedeAgua!: boolean;

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Roteiro salvo com sucesso',
  };

  inputError: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Inconsistência nos dados enviados',
  };

  validationError: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Verifique os campos inválidos',
  };

  internalError: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro desconhecido',
  };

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
    private readonly http: HttpClient,
    private readonly fb: FormBuilder,
    private readonly router: Router,
    @Inject(DOCUMENT) readonly document: Document
  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.id = event.url.split('/').pop() as string;
      }
    });

    this.form = this.fb.group(
      {
        nome_edicao: null,
        base: null,
        analytics: null,
        gss: null,
        leitura: null,
        reambulacao_adrcv: null,
        reambulacao_vcg: null,
        hidrometrado: null,
        consumo_fixo: null,
        ativa: null,
        cortada: null,
        pendente: null,
        retorno: null,
        nao_enviado: null,
        qt_coletores: [null, [Validators.required, Validators.min(1)]],
        qt_notas: [null, [Validators.required, Validators.min(7)]],
        dados_coletores: [null, Validators.required],
        lig_ref: [
          null,
          [Validators.required, Validators.pattern(/[1-9][0-9]{8}/gm)],
        ],
      },
      {
        validators: ColectorValidator,
      } as AbstractControlOptions
    );
  }

  changeSelect(event: any): void {
    if (event.target.value !== 'none') {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      this.http
        .get(
          `${environment.API_URL}/item-count-base-clients/${event.target.value}`
        )
        .subscribe((response: any) => {
          this.qtClients = response.itemCount;
        });
    } else {
      this.qtClients = 0;
    }
  }

  loadFilter(): void {
    this.http
      .get(`${environment.API_URL}/load-filter-by-id/${this.id}`, httpOptions)
      .subscribe((response: any) => {
        this.filter = response;
        this.linkDownloadSobras = `${environment.API_URL}/download-sobras/${this.id}/${this.accessToken}`;

        if (this.filter.includeComunidades !== undefined) {
          this.includeComunidades = this.filter.includeComunidades;
        }

        if (this.filter.includeRedeAgua !== undefined) {
          this.includeRedeAgua = this.filter.includeRedeAgua;
        }

        this.form.get('nome_edicao')?.setValue(this.filter.nome_edicao);
        this.form.get('nome_edicao')?.disable();

        this.form.get('base')?.setValue(this.filter.base);
        this.form.get('base')?.disable();

        this.form.get('analytics')?.setValue(this.filter.analytics);
        this.form.get('analytics')?.disable();

        this.form.get('gss')?.setValue(this.filter.gss);
        this.form.get('gss')?.disable();

        this.form.get('leitura')?.setValue(this.filter.leitura);
        this.form.get('leitura')?.disable();

        this.form
          .get('reambulacao_adrcv')
          ?.setValue(this.filter.reambulacao_adrcv);
        this.form.get('reambulacao_adrcv')?.disable();

        this.form.get('reambulacao_vcg')?.setValue(this.filter.reambulacao_vcg);
        this.form.get('reambulacao_vcg')?.disable();

        this.form.get('hidrometrado')?.setValue(this.filter.hidrometrado);
        this.form.get('hidrometrado')?.disable();

        this.form.get('consumo_fixo')?.setValue(this.filter.consumo_fixo);
        this.form.get('consumo_fixo')?.disable();

        this.form.get('ativa')?.setValue(this.filter.ativa);
        this.form.get('ativa')?.disable();

        this.form.get('cortada')?.setValue(this.filter.cortada);
        this.form.get('cortada')?.disable();

        this.form.get('pendente')?.setValue(this.filter.pendente);
        this.form.get('pendente')?.disable();

        this.form.get('retorno')?.setValue(this.filter.retorno);
        this.form.get('retorno')?.disable();

        this.form.get('nao_enviado')?.setValue(this.filter.nao_enviado);
        this.form.get('nao_enviado')?.disable();

        this.form.get('qt_coletores')?.setValue(this.filter.qt_coletores);
        this.form.get('qt_notas')?.setValue(this.filter.qt_notas);
        this.form.get('dados_coletores')?.setValue(this.filter.dados_coletores);
        this.form.get('lig_ref')?.setValue(this.filter.lig_ref);
      });
  }

  get window(): Window | null {
    return this.document.defaultView;
  }

  downloadSobras(): void {
    this.window?.open(this.linkDownloadSobras);
  }

  ngOnInit(): void {
    this.http
      .get(`${environment.API_URL}/list-valid-uploads`, httpOptions)
      .subscribe((response: any) => {
        this.validUploads = response.uploads;
      });

    this.loadFilter();
  }

  closeToast(): void {
    this.showToast = false;
  }

  checkValidation(): void {
    let formValid = true;
    let countErrors = 0;

    let insertObject = {};

    const baseOriginalName = this.validUploads.filter(
      (up: any) => this.form.controls['base'].value === up.id
    )[0].originalname;

    insertObject = { baseOriginalName, id: this.filter.id };

    Object.keys(this.form.controls).forEach((key: string) => {
      this.form.controls[key].markAsTouched({ onlySelf: true });
      insertObject = { [key]: this.form.controls[key].value, ...insertObject };

      if (
        this.form.controls[key].errors !== null ||
        this.form?.errors !== null
      ) {
        countErrors = countErrors + 1;
        formValid = false;
      }
    });

    if (!formValid) {
      this.showErrorMessages = true;
      this.toastMessage = this.validationError;
      this.showToastMessage();
    } else {
      this.http
        .post<any>(`${environment.API_URL}/edit-filter`, insertObject, {
          reportProgress: true,
          observe: 'events',
          ...this.httpOptions,
        })
        .pipe(catchError(this.errorMgmt))
        .subscribe((event: any) => {
          switch (event.type) {
            case HttpEventType.Response:
              switch (event.status) {
                case 200:
                  this.loadFilter();
                  this.toastMessage = this.successMessage;
                  this.showToastMessage();
                  break;
                case 500:
                  this.toastMessage = this.internalError;
                  this.showToastMessage();
                  break;
                case 400:
                  this.toastMessage = this.inputError;
                  this.showToastMessage();
                  break;
              }
          }
          this.toastMessage = this.successMessage;
        });
    }
  }

  errorMgmt(error: HttpErrorResponse): any {
    let errorMessage = '';

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }

    return throwError(() => errorMessage);
  }

  showToastMessage(): void {
    this.showToast = true;
    setTimeout(() => {}, 4000);
  }
}
