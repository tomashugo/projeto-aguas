import { Component, EventEmitter, Input, Output } from '@angular/core'

@Component({
  selector: 'modal-confirm',
  templateUrl: './modal-confirm.component.html',
  styleUrls: ['./modal-confirm.component.css']
})
export class ModalConfirmComponent {
  @Input() primaryText!: string
  @Input() secondaryText!: string
  @Output() confirm = new EventEmitter<boolean>()

  hideModal (): void {
    document.getElementById('modal-confirm')?.classList.add('hidden')
  }

  confirmAction () {
    this.confirm.emit(true)
  }
}
