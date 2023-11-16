import { format } from 'date-fns'
import ptBR from 'date-fns/locale/pt-BR'

import { environment } from '../../../environments/environment'

import { HttpClient, HttpEvent, HttpEventType, HttpHeaders } from '@angular/common/http'
import { Component, OnInit, ViewChild } from '@angular/core'
import { FormBuilder, FormGroup } from '@angular/forms'

import { FileUploadService } from 'src/app/services/file-upload.service'

export interface ToastMessage {
  title: string
  color: string
  message: string
}

@Component({
  selector: 'app-base',
  templateUrl: './base.component.html',
  styleUrls: ['./base.component.css']
})
export class BaseComponent implements OnInit {
  @ViewChild('formInput') formInput!: any

  showToast = false
  loading = false
  files!: any
  form: FormGroup
  uploadProgress: number = 0
  disableUploadButton = true

  toastMessage!: ToastMessage

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Arquivo enviado com sucesso'
  }

  wrongTypeMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Somente são aceitos arquivos Excel (.xlsx)'
  }

  specialCharacters: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Não serão aceitos espaços ou caracteres especiais no nome do arquivo'
  }

  invalidationMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Não serão aceitos espaços ou caracteres especiais no nome do arquivo'
  }

  accessToken = localStorage.getItem('accessToken') as string

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`
    })
  }

  constructor (
    private readonly http: HttpClient,
    private readonly fb: FormBuilder,
    private readonly fileUploadService: FileUploadService
  ) {
    this.form = this.fb.group({
      file: null
    })
  }

  compareCreatedAt (item1: any, item2: any): number {
    const date1 = new Date(item1.createdAt)
    const date2 = new Date(item2.createdAt)

    return date2.getTime() - date1.getTime()
  }

  changeInput (event?: Event): void {
    const target = event?.target as HTMLInputElement

    if (target?.files !== null) {
      const file = target.files[0]

      const format = /[ `!@#$%^&*+=[\]{};':"\\|,<>/?~]/gm

      if (file.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
        this.toastMessage = this.wrongTypeMessage
        this.showToastMessage()
        this.formInput.nativeElement.value = ''
      } else if (format.test(file.name)) {
        this.toastMessage = this.specialCharacters
        this.showToastMessage()
        this.formInput.nativeElement.value = ''
      } else {
        this.form.patchValue({
          file
        })

        this.form.get('file')?.updateValueAndValidity()
        this.disableUploadButton = false
      }
    }
  }

  getFiles (): void {
    this.http.get(`${environment.API_URL}/list-uploads`, this.httpOptions)
      .subscribe((response: any) => {
        this.files = response.uploads
        this.files.sort(this.compareCreatedAt)
        this.files.forEach((file: any) => {
          file.createdAt = format(new Date(file.createdAt), 'dd/MM/yy HH:mm:ss', { locale: ptBR })
        })
      })
  }

  ngOnInit (): void {
    console.log(environment.API_URL)
    this.getFiles()
  }

  showToastMessage (): void {
    this.showToast = true
    setTimeout(() => {
      this.showToast = false
    }, 4000)
  }

  submit (): void {
    this.loading = true
    const arquivo = this.form.value.file

    this.disableUploadButton = true

    this.fileUploadService.addFile(arquivo, `${environment.API_URL}/upload`, this.httpOptions.headers).subscribe((event: HttpEvent<HttpEventType>) => {
      this.form.reset()
      switch (event.type) {
        case HttpEventType.UploadProgress:
          if (event.total !== null && event.total !== undefined) {
            this.uploadProgress = Math.round((event.loaded / event.total) * 100)
          }
          break
        case HttpEventType.Response:
          switch (event.status) {
            case 200:
              this.toastMessage = this.successMessage
              this.showToastMessage()
              this.getFiles()
              this.formInput.nativeElement.value = ''
              setTimeout(() => {
                this.uploadProgress = 0
                this.loaded()
              }, 0)
          }
      }
    })
  }

  showInvalidation (event: string): void {
    this.invalidationMessage.message = event
    this.toastMessage = this.invalidationMessage
    this.showToastMessage()
  }

  closeToast (): void {
    this.showToast = false
  }

  loaded (): void {
    setTimeout(() => {
      this.loading = false
    })
  }
}
