import { environment } from '../../../environments/environment';

import {
  HttpClient,
  HttpErrorResponse,
  HttpEventType,
  HttpHeaders,
} from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import {
  AbstractControlOptions,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ColectorValidator } from 'src/form-validators/colector-validator';

@Component({
  templateUrl: './create-route.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
})
export class CreateRouteComponent implements OnInit {
  validUploads!: any;
  qtClients!: number;
  form: FormGroup;
  showErrorMessages = false;
  showToast = false;
  includeComunidades = true;
  includeOnlyRede = false;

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

  constructor(
    private readonly http: HttpClient,
    private readonly fb: FormBuilder
  ) {
    this.form = this.fb.group(
      {
        nome_edicao: ['', Validators.required],
        base: [null, Validators.required],
        analytics: false,
        gss: false,
        leitura: false,
        reambulacao_adrcv: false,
        reambulacao_vcg: false,
        hidrometrado: false,
        consumo_fixo: false,
        ativa: false,
        cortada: false,
        pendente: false,
        retorno: false,
        nao_enviado: false,
        fonte_coordenada: null,
        tipo_ligacao: null,
        situacao: null,
        ultimo_status: null,
        qt_coletores: [null, [Validators.required, Validators.min(1)]],
        qt_notas: [null, [Validators.required, Validators.min(7)]],
        dados_coletores: [null, Validators.required],
        // lig_ref: [null, [Validators.required, Validators.pattern(/[1-9][0-9]{8}/gm)]]
      },
      {
        validators: ColectorValidator,
      } as AbstractControlOptions
    );
  }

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

  ngOnInit(): void {
    this.http
      .get(`${environment.API_URL}/list-valid-uploads`, this.httpOptions)
      .subscribe((response: any) => {
        this.validUploads = response.uploads;
      });
  }

  changeIncludeComunidades(event: boolean): void {
    this.includeComunidades = event;
  }

  changeIncludeOnlyRede(event: boolean): void {
    this.includeOnlyRede = event;
  }

  changeSelect(event: any): void {
    if (event.target.value !== 'none') {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      this.http
        .get(
          `${environment.API_URL}/item-count-base-clients/${event.target.value}`,
          this.httpOptions
        )
        .subscribe((response: any) => {
          this.qtClients = response.itemCount;
        });
    } else {
      this.qtClients = 0;
    }
  }

  closeToast(): void {
    this.showToast = false;
  }

  checkValidation(): void {
    let formValid = true;
    let countErrors = 0;

    let insertObject = {};
    let baseOriginalName;

    if (this.form.controls['base']['errors'] === null) {
      baseOriginalName = this.validUploads.filter(
        (up: any) => this.form.controls['base'].value === up.id
      )[0].originalname;
    } else {
      this.showErrorMessages = true;
      this.toastMessage = this.validationError;
      this.showToastMessage();
      return;
    }

    insertObject = {
      baseOriginalName,
      includeComunidades: this.includeComunidades,
      includeOnlyRede: this.includeOnlyRede,
    };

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
        .post<any>(`${environment.API_URL}/add-filter`, insertObject, {
          reportProgress: true,
          observe: 'events',
          ...this.httpOptions,
        })
        .pipe(catchError(this.errorMgmt))
        .subscribe((event: any) => {
          this.form.reset();
          switch (event.type) {
            case HttpEventType.Response:
              switch (event.status) {
                case 200:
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

  changeGroup(event: any): void {
    const selectName = event.target.name;
    const selectValue = this.form.controls[selectName].value;
    switch (selectName) {
      case 'fonte_coordenada':
        this.form.controls['analytics'].setValue(selectValue);
        this.form.controls['gss'].setValue(selectValue);
        this.form.controls['leitura'].setValue(selectValue);
        this.form.controls['reambulacao_adrcv'].setValue(selectValue);
        this.form.controls['reambulacao_vcg'].setValue(selectValue);
        break;
      case 'tipo_ligacao':
        this.form.controls['hidrometrado'].setValue(selectValue);
        this.form.controls['consumo_fixo'].setValue(selectValue);
        break;
      case 'situacao':
        this.form.controls['ativa'].setValue(selectValue);
        this.form.controls['cortada'].setValue(selectValue);
        break;
      case 'ultimo_status':
        this.form.controls['pendente'].setValue(selectValue);
        this.form.controls['retorno'].setValue(selectValue);
        this.form.controls['nao_enviado'].setValue(selectValue);
        break;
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
    setTimeout(() => {
      this.showToast = false;
    }, 4000);
  }
}
