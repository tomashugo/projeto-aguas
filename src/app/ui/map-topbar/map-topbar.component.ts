import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-map-topbar',
  templateUrl: './map-topbar.component.html',
  styleUrls: ['./map-topbar.component.css']
})
export class MapTopbarComponent {
  @Output() buttonClick = new EventEmitter<string>();
  @Input() cities!: string[]

  selectedCity = ''

  showCity (city: string) {
    this.buttonClick.emit(this.selectedCity)
  }

  selectedItem (item: string) {
    this.selectedCity = item
  }
}
