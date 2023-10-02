import { Component } from '@angular/core';

@Component({
  selector: 'dropdown-menu',
  templateUrl: './dropdown-menu.component.html',
  styleUrls: ['./dropdown-menu.component.css']
})
export class DropdownMenuComponent {
  items: string[] = ['Belford Roxo', 'Duque de Caxias', 'Itaboraí', 'Japerí', 'Mage', 'Maricá', 'Mesquita', 'Nilópolis', 'Nova Iguaçu', 'Queimados', 'Rio Bonito']
  filteredItems = this.items
  selectedItem = ''

  itemsFilter (event: any) {
    const value = event.target.value.toLowerCase()
    if (value != '') {
      this.filteredItems = this.filteredItems.filter((itemValue) => itemValue.toLowerCase().includes(value))
    }
    else {
      this.filteredItems = this.items
    }
  }

  selectItem (event: any) {
    this.selectedItem = event.target.value
  }
}
