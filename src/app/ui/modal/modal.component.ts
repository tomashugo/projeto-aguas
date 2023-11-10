import { Component, EventEmitter, Input, Output } from '@angular/core'

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css']
})
export class ModalComponent {
  @Output() irParaCoordenada = new EventEmitter<any>()
  @Input() marker: any
  @Input() coordenadaSugerida?: any

  hideModal (): void {
    document.getElementById('modal')?.classList.add('hidden')
  }

  async saveToClipboard (stringToSave: string): Promise<void> {
    await navigator.clipboard.writeText(stringToSave)
    document.getElementById('copiado-badge')?.classList.remove('hidden')
    setTimeout(() => {
      document.getElementById('copiado-badge')?.classList.add('hidden')
    }, 1500)
  }

  irParaCoordenadaSugerida (lat: number, lng: number): void {
    this.irParaCoordenada.emit({ lat, lng })
    this.hideModal()
  }
}
