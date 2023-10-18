import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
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
export class MapTopbarComponent implements OnInit {
  @Output() buttonClick = new EventEmitter<ButtonClickEvent>()
  @Input() cities!: string[]
  @Input() bdis!: string[]
  @Input() layers!: string[]

  @ViewChild('menuCidades') menuCidades!: DropdownMenuComponent
  @ViewChild('menuRoteiros') menuRoteiros!: DropdownMenuComponent
  @ViewChild('menuCamadas') menuCamadas!: DropdownMenuComponent

  private buttonList: any[] = []

  selected = ''

  private emitEvent (label: string, selected: string) {
    this.buttonClick.emit({ label, selected: selected })
  }

  ngOnInit (): void {
    this.buttonList = [
      {
        label: 'Cidades',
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

  showCity (city: string) {
    this.emitEvent('Cidades', city)
    this.menuRoteiros.buttonLabel = 'Roteiros'
    this.menuCamadas.buttonLabel = 'Camadas'
  }

  showBdi (bdi: string) {
    this.emitEvent('Roteiros', bdi)
    this.menuCidades.buttonLabel = 'Cidades'
    this.menuCamadas.buttonLabel = 'Camadas'
  }

  showLayers(layer: string) {
    this.emitEvent('Camadas', layer)
    this.menuRoteiros.buttonLabel = 'Roteiros'
    this.menuCidades.buttonLabel = 'Cidades'
  }

  selectedItem (item: string) {
    this.selected = item
  }

  menuExpanded (event: DropdownMenuComponent) {
    if (event.label === 'Cidades') {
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
