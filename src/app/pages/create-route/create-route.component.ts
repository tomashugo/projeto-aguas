import { HttpClient, HttpErrorResponse, HttpEventType } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { throwError } from 'rxjs'
import { catchError } from 'rxjs/operators'
import { ToastMessage } from '../base/base.component'

@Component({
  selector: 'app-create-route',
  templateUrl: './create-route.component.html',
  styleUrls: ['./create-route.component.css']
})
export class CreateRouteComponent implements OnInit {
  validUploads!: any
  qtClients!: number
  form: FormGroup
  showErrorMessages = false
  showToast = false

  toastMessage!: ToastMessage

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Roteiro salvo com sucesso'
  }

  inputError: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Inconsistência nos dados enviados'
  }

  validationError: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Verifique os campos inválidos'
  }

  internalError: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro desconhecido'
  }

  constructor (
    private readonly http: HttpClient,
    private readonly fb: FormBuilder
  ) {
    this.form = this.fb.group({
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
      qt_coletores: [null, [Validators.required, Validators.min(1), Validators.pattern(/\d+/g)]],
      qt_notas: [null, [Validators.required, Validators.min(10), Validators.pattern(/\d+/g)]],
      dados_coletores: [null, Validators.required]
      // lig_ref: [null, [Validators.required, Validators.pattern(/^[1-9][0-9]{8}$/gm)]]
    })
  }

  changeSelect (event: any): void {
    if (event.target.value !== 'none') {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      this.http.get(`http://localhost:5050/api/item-count-base-clients/${event.target.value}`).subscribe((response: any) => {
        this.qtClients = response.itemCount
      })
    } else {
      this.qtClients = 0
    }
  }

  ngOnInit (): void {
    this.http.get('http://localhost:5050/api/list-valid-uploads').subscribe((response: any) => {
      this.validUploads = response.uploads
    })
  }

  closeToast (): void {
    this.showToast = false
  }

  checkValidation (): void {
    let formValid = true
    let countErrors = 0

    let insertObject = {}

    const baseOriginalName = this.validUploads.filter((up: any) => this.form.controls['base'].value === up.id)[0].originalname

    insertObject = { baseOriginalName }

    Object.keys(this.form.controls).forEach((key: string) => {
      insertObject = { [key]: this.form.controls[key].value, ...insertObject }

      if (this.form.controls[key].errors !== null) {
        console.log(this.form.controls[key].errors)
        countErrors = countErrors + 1
        formValid = false
      }
    })

    if (!formValid) {
      this.showErrorMessages = true
      this.toastMessage = this.validationError
      this.showToastMessage()
    } else {
      this.http
        .post<any>('http://localhost:5050/api/add-filter', insertObject, { reportProgress: true, observe: 'events' })
        .pipe(catchError(this.errorMgmt))
        .subscribe((event: any) => {
          this.form.reset()
          switch (event.type) {
            case HttpEventType.Response:
              switch (event.status) {
                case 200:
                  this.toastMessage = this.successMessage
                  this.showToastMessage()
                  break
                case 500:
                  this.toastMessage = this.internalError
                  this.showToastMessage()
                  break
                case 400:
                  this.toastMessage = this.inputError
                  this.showToastMessage()
                  break
              }
          }
          this.toastMessage = this.successMessage
        })
    }
  }

  errorMgmt (error: HttpErrorResponse): any {
    let errorMessage = ''

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`
    }

    return throwError(() => errorMessage)
  }

  showToastMessage (): void {
    this.showToast = true
    setTimeout(() => {
      this.showToast = false
    }, 4000)
  }
}
