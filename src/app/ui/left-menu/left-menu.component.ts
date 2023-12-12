import { Component, Input, OnInit } from '@angular/core'
import { initFlowbite } from 'flowbite'
import { environment } from 'src/environments/environment'

@Component({
  selector: 'app-left-menu',
  templateUrl: './left-menu.component.html',
  styleUrls: ['./left-menu.component.css']
})
export class LeftMenuComponent implements OnInit {
  @Input() route!: string
  @Input() accountData!: any
  showMenuMap!: boolean
  showMenuConfig!: boolean

  ngOnInit(): void {
    if (environment.COMPANY === 'Light') {
      this.showMenuConfig = true
      this.showMenuMap = false
    } else {
      this.showMenuConfig = false
      this.showMenuMap = true
    }

    initFlowbite()
  }

  logout(): void {
    localStorage.removeItem('accessToken')
    window.location.reload()
  }
}
