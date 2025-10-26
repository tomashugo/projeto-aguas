import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'modal-confirm',
  templateUrl: './modal-confirm.component.html',
  standalone: true,
  imports: [CommonModule],
})
export class ModalConfirmComponent {
  @Input() primaryText!: string;
  @Input() secondaryText!: string;
  @Output() confirm = new EventEmitter<boolean>();

  hideModal(): void {
    document.getElementById('modal-confirm')?.classList.add('hidden');
  }

  confirmAction() {
    this.confirm.emit(true);
  }
}
