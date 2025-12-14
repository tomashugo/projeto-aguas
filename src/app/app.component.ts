import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { LoginService } from './services/login/login.service';
import { FrontendSetupService } from './services/frontend-setup/frontend-setup.service';
import { UserService } from './services/user/user.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
})
export class AppComponent implements OnInit {
  title = 'myApp';
  route: string = '';
  accountData!: any;
  connected = false;
  showMenuMap = false;
  sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';

  constructor(
    private readonly router: Router,
    private readonly loginService: LoginService,
    private readonly frontendSetupService: FrontendSetupService,
    private readonly userService: UserService,
    private readonly httpClient: HttpClient
  ) {
    this.frontendSetupService.setHttpClient(this.httpClient);
  }

  onSidebarCollapsedChange(collapsed: boolean): void {
    this.sidebarCollapsed = collapsed;
  }

  async ngOnInit(): Promise<void> {
    this.frontendSetupService.getFrontendSetup().subscribe((response: any) => {
      if (response && Array.isArray(response) && response.length > 0) {
        const setup = response[0];
        if (setup && typeof setup.show_menu_map === 'boolean') {
          this.showMenuMap = setup.show_menu_map;
        }
      }
    });

    await this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.route = event.urlAfterRedirects;
          this.route = this.route.split('?')[0];
        }
      });

    if (
      localStorage.getItem('accessToken') !== null &&
      localStorage.getItem('accessToken') !== undefined
    ) {
      this.connected = true;

      if (this.accountData === undefined) {
        const returnUserData = await this.loginService.getUserData();
        returnUserData.subscribe({
          next: (value: any) => {
            this.accountData = value;
            this.userService.setAccountData(value);
          },
          error: (value: any) => {
            this.connected = false;
            localStorage.removeItem('accessToken');
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            this.router.navigate(['/login']);
          },
        });
      }
    } else {
      await this.router.navigate(['/login']);
    }
  }
}
