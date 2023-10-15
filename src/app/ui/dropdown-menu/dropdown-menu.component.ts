import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'dropdown-menu',
  templateUrl: './dropdown-menu.component.html',
  styleUrls: ['./dropdown-menu.component.css']
})
export class DropdownMenuComponent {
  @Input() items!: string[]
  @Output() selectedItem = new EventEmitter<string>()
  @Output() showCity = new EventEmitter<string>()
  @ViewChild('menuButton') menuButton!: ElementRef<HTMLButtonElement>
  @ViewChild('menu') menu!: ElementRef<HTMLDivElement>

  selected = ''
  filteredItems!: string[]
  status = false
  clicked = false
  buttonLabel = 'Cidades'

  itemsFilter (event: any) {
    const value = event.target.value.toLowerCase()
    if (value != '') {
      this.filteredItems = this.filteredItems.filter((itemValue) => itemValue.toLowerCase().includes(value))
    }
    else {
      this.filteredItems = this.items
    }
  }

  constructor () {
    setTimeout(() => {
      this.filteredItems = this.items.sort()
    }, 0)
  }

  selectItem (event: any) {
    this.selected = event.target.value
    this.selectedItem.emit(this.selected)
  }

  showCityEvent () {
    this.showCity.emit(this.selected)
    this.buttonLabel = this.selected
    this.toggle()
  }

  toggle () {
    const menu = document.getElementById('dropdownCityMenu')

    const left = this.menuButton.nativeElement.offsetLeft
    const top = this.menuButton.nativeElement.offsetTop
    const width = this.menuButton.nativeElement.clientWidth

    if (!this.status) {
      menu?.classList.remove('hidden')
      menu?.classList.add('block')
      const menuWidth = this.menu.nativeElement.clientWidth
      const leftOffset = (menuWidth - width) / 2
      menu?.setAttribute("style", `position: absolute; left: ${left - leftOffset}px; top: ${top + 50}px; margin: 0px;height: auto;`)
      this.status = true
    }
    else {
      menu?.classList.remove('block')
      menu?.classList.add('hidden')
      this.status = false
    }
  }
}
