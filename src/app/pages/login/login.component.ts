import { Component } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'

import { LoginService } from 'src/app/services/login.service'

@Component({
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  form: FormGroup

  constructor (
    private readonly fb: FormBuilder,
    private readonly loginService: LoginService
  ) {
    this.form = this.fb.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required]]
    })
  }

  async checkValidation (event: any): Promise<void> {
    event.preventDefault()
    if (this.form.controls['email'].valid && this.form.controls['password'].valid) {
      const email = this.form.controls['email'].value
      const password = this.form.controls['password'].value

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      this.loginService.login({ email, password })
    }
  }
}
