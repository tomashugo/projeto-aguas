import { Component, Input, OnInit } from '@angular/core'
import { initFlowbite } from 'flowbite'

@Component({
  selector: 'app-left-menu',
  templateUrl: './left-menu.component.html',
  styleUrls: ['./left-menu.component.css']
})
export class LeftMenuComponent implements OnInit {
  @Input() route!: string
  @Input() accountData!: any
  @Input() showMenuMap?: boolean
  @Input() showMenuConfig?: boolean

  ngOnInit(): void {
    initFlowbite()
  }

  logout(): void {
    localStorage.removeItem('accessToken')
    window.location.reload()
  }
}
