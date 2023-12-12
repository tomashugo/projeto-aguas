import { Component, OnInit } from '@angular/core'
import { NavigationEnd, Router } from '@angular/router'
import { filter } from 'rxjs/operators'
import { LoginService } from './services/login/login.service'
import { FrontendSetupService } from './services/frontend-setup/frontend-setup.service'
import { HttpClient } from '@angular/common/http'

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
  showMenuConfig = false

  constructor (
    private readonly router: Router,
    private readonly loginService: LoginService,
    private readonly frontendSetupService: FrontendSetupService,
    private readonly httpClient: HttpClient
  ) { 
    this.frontendSetupService.setHttpClient(this.httpClient)
  }

  async ngOnInit (): Promise<void> {
    this.frontendSetupService.getFrontendSetup().subscribe((response: any) => {
      console.log(response)
      response = response[0]
      this.showMenuMap = response.show_menu_map
      this.showMenuConfig = response.show_menu_config
    })  

    await this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.route = event.urlAfterRedirects
          this.route = this.route.split('?')[0]
          console.log(`this.route: ${this.route}`)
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
