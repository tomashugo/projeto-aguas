import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'new-modal',
  templateUrl: './new-modal.component.html',
  standalone: true,
  imports: [CommonModule],
})
export class NewModalComponent {
  @Output() irParaCoordenada = new EventEmitter<any>();
  @Input() marker: any;
  @Input() coordenadaSugerida?: any;
  @Input() equipe!: string;
  @Input() nota!: string;
  @Input() instalacao!: string;

  hideModal(): void {
    document.getElementById('modal')?.classList.add('hidden');
  }

  async saveToClipboard(stringToSave: string): Promise<void> {
    await navigator.clipboard.writeText(stringToSave);
    document.getElementById('copiado-badge')?.classList.remove('hidden');
    setTimeout(() => {
      document.getElementById('copiado-badge')?.classList.add('hidden');
    }, 1500);
  }

  irParaCoordenadaSugerida(lat: number, lng: number): void {
    this.irParaCoordenada.emit({ lat, lng });
    this.hideModal();
  }
}
