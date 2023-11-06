import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import env from 'config/env'

import { LoginService } from 'src/app/services/login.service'

@Component({
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  form: FormGroup
  logoPath = `${env.domain}/images/logo.png`

  constructor (
    private readonly fb: FormBuilder,
    private readonly loginService: LoginService,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    })
  }

  async ngOnInit (): Promise<void> {
    this.form.controls['email'].setValue(null)
    this.form.controls['password'].setValue(null)

    if (localStorage.getItem('accessToken') !== null && localStorage.getItem('accessToken') !== undefined) {
      await this.router.navigate(['/base'])
    }
  }

  async checkValidation (event: any): Promise<void> {
    event.preventDefault()
    if (this.form.controls['email'].valid && this.form.controls['password'].valid) {
      const email = this.form.controls['email'].value
      const password = this.form.controls['password'].value

      this.loginService.login({ email, password }).subscribe(
        {
          // @eslint-disable-next-line @typescript-eslint/no-floating-promises
          next: async (response: any) => {
            localStorage.setItem('accessToken', response.accessToken)
            // @eslint-disable-next-line @typescript-eslint/no-floating-promises
            await this.router.navigate(['/base'])
            window.location.reload()
          },
          error: (error) => {
            console.log(error)
            alert('Login e senha inválidos')
          }
        }
      )
    }
  }
}
