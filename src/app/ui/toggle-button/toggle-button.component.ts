import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'

@Component({
  selector: 'toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrls: ['./toggle-button.component.css']
})
export class ToggleButtonComponent implements OnInit {
  @Input() defaultValue: boolean = false
  @Input() toggleEnabled: boolean = true
  @Output() value = new EventEmitter<boolean>()

  enabled = false

  ngOnInit (): void {
    this.enabled = this.defaultValue
  }

  toggle (): void {
    if (this.toggleEnabled) {
      this.enabled = !this.enabled
      this.value.emit(this.enabled)
    }
  }
}
