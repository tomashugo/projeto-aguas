import { Component } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'myApp'
  route: string = ''

  constructor (private readonly router: Router, private readonly activatedRoute: ActivatedRoute) { }

  ngOnInit (): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.route = event.urlAfterRedirects
          this.route = this.route.split('?')[0]
        }
      })
  }
}
