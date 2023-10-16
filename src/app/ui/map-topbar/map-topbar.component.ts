import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { DropdownMenuComponent } from '../dropdown-menu/dropdown-menu.component';

export type ButtonClickEvent = {
  label: string,
  selected: string
}

@Component({
  selector: 'app-map-topbar',
  templateUrl: './map-topbar.component.html',
  styleUrls: ['./map-topbar.component.css']
})
export class MapTopbarComponent {
  @Output() buttonClick = new EventEmitter<ButtonClickEvent>()
  @Input() cities!: string[]
  @Input() bdis!: string[]

  @ViewChild('menuCidades') menuCidades!: DropdownMenuComponent
  @ViewChild('menuRoteiros') menuRoteiros!: DropdownMenuComponent

  selected = ''

  emitEvent (label: string, selected: string) {
    this.buttonClick.emit({ label, selected: selected })
  }

  showCity (city: string) {
    this.emitEvent('Cidades', city)
    this.menuRoteiros.buttonLabel = 'Roteiros'
  }

  showBdi (bdi: string) {
    this.emitEvent('Roteiros', bdi)
    this.menuCidades.buttonLabel = 'Cidades'
  }

  selectedItem (item: string) {
    this.selected = item
  }

  menuExpanded (event: DropdownMenuComponent) {
    if (event.label === 'Cidades') {
      if (this.menuRoteiros.status) this.menuRoteiros.toggle()
    }
    if (event.label === 'Roteiros') {
      if (this.menuCidades.status) this.menuCidades.toggle()
    }
  }
}
