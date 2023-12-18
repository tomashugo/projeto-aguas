import { Component } from '@angular/core';

@Component({
  selector: 'modal-edit-config',
  templateUrl: './modal-edit-config.component.html',
})
export class ModalEditConfigComponent {
  close () {
    document.getElementById('modal-edit-config')?.classList.add('hidden')
  }
}
