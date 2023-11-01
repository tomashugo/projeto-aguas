import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core'
import { DropdownMenuComponent } from '../dropdown-menu/dropdown-menu.component'

export interface ButtonClickEvent {
  label: string
  selected: string
}

@Component({
  selector: 'app-map-topbar',
  templateUrl: './map-topbar.component.html',
  styleUrls: ['./map-topbar.component.css']
})
export class MapTopbarComponent implements OnInit {
  @Output() buttonClick = new EventEmitter<ButtonClickEvent>()
  @Output() clearClick = new EventEmitter<void>()
  @Input() cities!: string[]
  @Input() bdis!: string[]
  @Input() layers!: string[]

  @ViewChild('menuCidades') menuCidades!: DropdownMenuComponent
  @ViewChild('menuRoteiros') menuRoteiros!: DropdownMenuComponent
  @ViewChild('menuCamadas') menuCamadas!: DropdownMenuComponent

  buttonList: any[] = []

  selected = ''

  emitEvent (label: string, selected: string): void {
    this.buttonClick.emit({ label, selected })
  }

  ngOnInit (): void {
    this.buttonList = [
      {
        label: 'Polígonos',
        componentRef: this.menuCidades
      },
      {
        label: 'Roteiros',
        componentRef: this.menuRoteiros
      },
      {
        label: 'Camadas',
        componentRef: this.menuCamadas
      }
    ]
  }

  showCity (city: string): void {
    this.emitEvent('Polígonos', city)
    this.menuRoteiros.buttonLabel = 'Roteiros'
    this.menuCamadas.buttonLabel = 'Camadas'
  }

  showBdi (bdi: string): void {
    this.emitEvent('Roteiros', bdi)
    this.menuCidades.buttonLabel = 'Polígonos'
    this.menuCamadas.buttonLabel = 'Camadas'
  }

  showLayers (layer: string): void {
    this.emitEvent('Camadas', layer)
    // this.menuRoteiros.buttonLabel = 'Roteiros'
    // this.menuCidades.buttonLabel = 'Cidades'
  }

  selectedItem (item: string): void {
    this.selected = item
  }

  clear(event: any) {
    this.clearClick.emit()
  }

  menuExpanded (event: DropdownMenuComponent): void {
    if (event.label === 'Polígonos') {
      if (this.menuRoteiros.status) this.menuRoteiros.toggle()
      if (this.menuCamadas.status) this.menuCamadas.toggle()
    }
    if (event.label === 'Roteiros') {
      if (this.menuCidades.status) this.menuCidades.toggle()
      if (this.menuCamadas.status) this.menuCamadas.toggle()
    }
    if (event.label === 'Camadas') {
      if (this.menuCidades.status) this.menuCidades.toggle()
      if (this.menuRoteiros.status) this.menuRoteiros.toggle()
    }
  }
}
