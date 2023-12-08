import { Component, OnInit } from '@angular/core'
import { NavigationEnd, Router } from '@angular/router'
import { filter } from 'rxjs/operators'
import { LoginService } from './services/login.service'

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'myApp'
  route: string = ''
  accountData!: any
  connected = false
  showMenuMap = false
  showMenuConfig = true

  constructor (
    private readonly router: Router,
    private readonly loginService: LoginService
  ) { }

  async ngOnInit (): Promise<void> {
    await this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.route = event.urlAfterRedirects
          this.route = this.route.split('?')[0]
        }
      })

    if (localStorage.getItem('accessToken') !== null && localStorage.getItem('accessToken') !== undefined) {
      this.connected = true
      console.log(localStorage.getItem('accessToken'))

      if (this.accountData === undefined) {
        const returnUserData = await this.loginService.getUserData()
        returnUserData.subscribe({
          next: (value: any) => {
            this.accountData = value
          },
          error: (value: any) => {
            this.connected = false
            localStorage.removeItem('accessToken')
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            this.router.navigate(['/login'])
          }
        })
      }
    } else {
      await this.router.navigate(['/login'])
    }
  }
}
