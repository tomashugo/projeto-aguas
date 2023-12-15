import { AfterViewInit, Component, EventEmitter, Input, Output } from '@angular/core'
import { FormBuilder, FormGroup } from '@angular/forms'

@Component({
  selector: 'modal-delete',
  templateUrl: './modal-delete.component.html',
  styleUrls: ['./modal-delete.component.css']
})
export class ModalDeleteComponent implements AfterViewInit {
  @Input() itemName!: string
  @Input() itemId!: string
  @Output() deleteItem = new EventEmitter<string>()
  valid = false

  form!: FormGroup

  constructor (private readonly fb: FormBuilder) {
    this.form = this.fb.group({
      item: null
    })
  }

  ngAfterViewInit(): void {    
    this.form.get('item')?.valueChanges.subscribe((change) => {
      if (change === this.itemName) {
        this.valid = true        
      } else {
        this.valid = false
      }
    })
  }

  confirmDelete () {
    this.deleteItem.emit(this.itemId)
    this.hideModal()
  }

  hideModal (): void {
    document.getElementById('modal')?.classList.add('hidden')
    this.form.get('item')?.setValue('')
  }
}
