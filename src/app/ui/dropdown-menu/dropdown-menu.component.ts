import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core'

@Component({
  selector: 'dropdown-menu',
  templateUrl: './dropdown-menu.component.html',
  styleUrls: ['./dropdown-menu.component.css']
})
export class DropdownMenuComponent implements OnInit, OnChanges {
  @Input() items!: string[]
  @Input() label!: string
  @Output() selectedItem = new EventEmitter<string>()
  @Output() showItem = new EventEmitter<string>()
  @Output() menuExpanded = new EventEmitter<DropdownMenuComponent>()
  @ViewChild('menuButton') menuButton!: ElementRef<HTMLButtonElement>
  @ViewChild('menu') menu!: ElementRef<HTMLDivElement>

  selected = ''
  filteredItems!: string[]
  status = false
  clicked = false
  buttonLabel = ''

  constructor () {
    setTimeout(() => {
      this.filteredItems = this.items.sort()
    }, 0)
  }

  ngOnInit (): void {
    this.buttonLabel = this.label
  }

  ngOnChanges (change: SimpleChanges): void {
    setTimeout(() => {
      this.filteredItems = this.items.sort()
    }, 0)
  }
  

  itemsFilter (event: any): void {
    const value = event.target.value.toLowerCase()
    if (value !== '') {
      this.filteredItems = this.filteredItems.filter((itemValue) => itemValue.toLowerCase().includes(value))
    } else {
      this.filteredItems = this.items
    }
  }

  selectItem (event: any): void {
    this.selected = event.target.value
    this.selectedItem.emit(this.selected)
  }

  showItemEvent (): void {
    this.showItem.emit(this.selected)
    this.buttonLabel = this.selected
    this.toggle()
  }

  toggle (): void {
    const menu = document.getElementById(`dropdownMenu-${this.label}`)

    const left = this.menuButton.nativeElement.offsetLeft
    const top = this.menuButton.nativeElement.offsetTop
    const width = this.menuButton.nativeElement.clientWidth

    if (!this.status) {
      menu?.classList.remove('hidden')
      menu?.classList.add('block')
      const menuWidth = this.menu.nativeElement.clientWidth
      const leftOffset = (menuWidth - width) / 2
      menu?.setAttribute('style', `position: absolute; left: ${left - leftOffset}px; top: ${top + 50}px; margin: 0px;height: auto;`)
      this.status = true
      this.menuExpanded.emit(this)
    } else {
      menu?.classList.remove('block')
      menu?.classList.add('hidden')
      this.status = false
    }
  }
}
