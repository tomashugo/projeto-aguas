import { Component } from '@angular/core'
import { NavigationEnd, Router } from '@angular/router'
import { Observable } from 'rxjs'
import { filter } from 'rxjs/operators'
import { LoginService } from './services/login.service'

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'myApp'
  route: string = ''
  accountData!: any
  connected = false

  constructor (
    private readonly router: Router,
    private readonly loginService: LoginService
  ) { }

  async ngOnInit (): Promise<void> {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.route = event.urlAfterRedirects
          this.route = this.route.split('?')[0]
        }
      })

    await this.loginService.hasAccessToken()
      .then(async (response: boolean) => {
        this.connected = response
        console.log(this.connected)
        if (!this.connected) {
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          this.router.navigate(['/login'])
        }
        await this.loginService.getUserData().then((response: Observable<any>) => {
          response.subscribe((response: any) => {
            this.accountData = response.body
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            this.router.navigate(['/base'])
          }, (error) => {
            console.log(error)
            this.connected = false
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            this.router.navigate(['/login'])
          })
        })
      })
  }
}
