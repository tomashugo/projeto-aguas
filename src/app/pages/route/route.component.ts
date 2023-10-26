import { Component } from '@angular/core'
import { Router } from '@angular/router'

@Component({
  selector: 'app-route',
  templateUrl: './route.component.html',
  styleUrls: ['./route.component.css']
})
export class RouteComponent {
  constructor (private readonly router: Router) { }

  async goTo (path: string): Promise<void> {
    await this.router.navigate([path])
  }
}
