import { HttpClient } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'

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
      qt_coletores: [null, [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]{1,}$/gm)]],
      qt_notas: [null, [Validators.required, Validators.min(10)]],
      dados_coletores: [null, Validators.required],
      lig_ref: [null, [Validators.required, Validators.pattern(/^[1-9][0-9]{8}$/gm)]]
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

  checkValidation (): void {
    let formValid = true
    let countErrors = 0

    Object.keys(this.form.controls).forEach((key: string) => {
      if (this.form.controls[key].errors !== null) {
        console.log(this.form.controls[key].errors)
        countErrors = countErrors + 1
        formValid = false
      }
    })

    if (!formValid) {
      this.showErrorMessages = true
    }

    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    console.log(`Form is valid: ${formValid}`)
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    console.log(`Errors count: ${countErrors}`)
  }
}
