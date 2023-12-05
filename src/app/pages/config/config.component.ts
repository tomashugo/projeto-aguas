import { Component, ViewChild } from '@angular/core';

@Component({
  selector: 'app-config',
  templateUrl: './config.component.html',
  styleUrls: ['./config.component.css']
})
export class ConfigComponent {
  tabSelected = 'vehicles'

  selectTab(tabName: string) {
    this.tabSelected = tabName
  }  
}
